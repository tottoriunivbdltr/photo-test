import { supabaseAdmin } from "@/lib/supabaseAdmin";

type Photo = {
  name: string;
  date: string;
  photoId: string;
  category: string;
};

export async function getPhotos(category: string): Promise<Photo[]> {
  const folder = `f_2026_tn_${category}`;

  const { data, error } = await supabaseAdmin.storage
    .from("photos")
    .list(folder, {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });

  if (error) {
    throw new Error(`写真取得に失敗しました: ${error.message}`);
  }

  const photos: Photo[] = [];

  for (const file of data ?? []) {
    if (!file.name.toLowerCase().endsWith(".jpg")) {
      continue;
    }

    const match = file.name.match(
      /^f_(\d{8})_tn_([^_]+)_([brt])\.jpg$/i
    );

    if (!match) {
      continue;
    }

    photos.push({
      name: `${folder}/${file.name}`,
      date: match[1],
      photoId: match[2],
      category: match[3],
    });
  }

  return photos;
}

type GeneratedQuestion = {
  targetPhoto: string;
  correctPhoto: string | null;
  hasMatch: boolean;
};

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function generateQuestion(photos: Photo[]): GeneratedQuestion {
  // 写真識別IDごとに写真をまとめる
  const photoGroups = new Map<string, Photo[]>();

  for (const photo of photos) {
    const group = photoGroups.get(photo.photoId) ?? [];
    group.push(photo);
    photoGroups.set(photo.photoId, group);
  }

  // 同じ写真識別IDを持つ写真が複数あるグループ
  const matchGroups = [...photoGroups.values()].filter(
    (group) => group.length >= 2
  );

  // 写真識別IDが1つしかない写真
  const noMatchPhotos = [...photoGroups.values()]
    .filter((group) => group.length === 1)
    .flat();

  // 50%の確率で一致あり・一致なしを選択
  const hasMatch = Math.random() < 0.5;

  if (hasMatch) {
    if (matchGroups.length === 0) {
      throw new Error("一致あり問題を生成できる写真がありません。");
    }

    const selectedGroup = randomItem(matchGroups);
    const targetPhoto = randomItem(selectedGroup);

    const correctCandidates = selectedGroup.filter(
      (photo) => photo.name !== targetPhoto.name
    );

    const correctPhoto = randomItem(correctCandidates);

    return {
      targetPhoto: targetPhoto.name,
      correctPhoto: correctPhoto.name,
      hasMatch: true,
    };
  }

  if (noMatchPhotos.length === 0) {
    throw new Error("一致なし問題を生成できる写真がありません。");
  }

  const targetPhoto = randomItem(noMatchPhotos);

  return {
    targetPhoto: targetPhoto.name,
    correctPhoto: null,
    hasMatch: false,
  };
}

export function generateThreeQuestions(photos: Photo[]) {
  return {
    q1: generateQuestion(photos),
    q2: generateQuestion(photos),
    q3: generateQuestion(photos),
  };
}

export async function saveQuestions(
  participantId: number,
  category: "b" | "r" | "t",
  questions: ReturnType<typeof generateThreeQuestions>
) {
  const tableName = `participantid_questiondata_${category}`;

  const { error } = await supabaseAdmin
    .from(tableName)
    .insert({
      participant_id: participantId,

     q1_target_photo: questions.q1.targetPhoto.split("/").pop(),
     q1_correct_photo: questions.q1.correctPhoto?.split("/").pop() ?? null,

     q2_target_photo: questions.q2.targetPhoto.split("/").pop(),
     q2_correct_photo: questions.q2.correctPhoto?.split("/").pop() ?? null,

     q3_target_photo: questions.q3.targetPhoto.split("/").pop(),
     q3_correct_photo: questions.q3.correctPhoto?.split("/").pop() ?? null,
    });

  if (error) {
    throw new Error(`問題データの保存に失敗しました: ${error.message}`);
  }
}