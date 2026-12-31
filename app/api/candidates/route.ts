
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

type Photo = {
  name: string;
  photoId: string;
};

function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const participantId = searchParams.get("participantId");
  const category = searchParams.get("category");
  const minor = searchParams.get("minor");

  if (!participantId || !category || !minor) {
    return NextResponse.json(
      { error: "必要な情報が不足しています。" },
      { status: 400 }
    );
  }

  if (!["b", "r", "t"].includes(category)) {
    return NextResponse.json(
      { error: "カテゴリが不正です。" },
      { status: 400 }
    );
  }

  if (!["1", "2", "3"].includes(minor)) {
    return NextResponse.json(
      { error: "小問番号が不正です。" },
      { status: 400 }
    );
  }

  const tableName = `participantid_questiondata_${category}`;
  const targetColumn = `q${minor}_target_photo`;
  const correctColumn = `q${minor}_correct_photo`;

  const { data: rawData, error } = await supabaseAdmin
    .from(tableName)
    .select(`${targetColumn}, ${correctColumn}`)
    .eq("participant_id", Number(participantId))
    .single();

  const data = rawData as Record<string, string | null> | null;

  if (error || !data) {
    console.error("Candidate question fetch error:", error);

    return NextResponse.json(
      { error: "問題データの取得に失敗しました。" },
      { status: 500 }
    );
  }

  const targetPhoto = data[targetColumn];
  const correctPhoto = data[correctColumn];

  if (!targetPhoto) {
    return NextResponse.json(
      { error: "ターゲット写真がありません。" },
      { status: 404 }
    );
  }

  const folder = `f_2026_tn_${category}`;

  const { data: storageData, error: storageError } =
    await supabaseAdmin.storage.from("photos").list(folder, {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });

  if (storageError) {
    return NextResponse.json(
      { error: "候補写真の取得に失敗しました。" },
      { status: 500 }
    );
  }

  const photos: Photo[] = [];

  for (const file of storageData ?? []) {
    if (!file.name.toLowerCase().endsWith(".jpg")) continue;

    const match = file.name.match(
      /^f_(\d{8})_tn_([^_]+)_([brt])\.jpg$/i
    );

    if (!match) continue;

    photos.push({
      name: file.name,
      photoId: match[2],
    });
  }

  const targetMatch = targetPhoto.match(
    /^f_(\d{8})_tn_([^_]+)_([brt])\.jpg$/i
  );

  if (!targetMatch) {
    return NextResponse.json(
      { error: "ターゲット写真のファイル名が不正です。" },
      { status: 500 }
    );
  }

  const targetPhotoId = targetMatch[2];

  // ターゲットと同じ個体の写真を除外
  let candidates = photos.filter(
    (photo) => photo.photoId !== targetPhotoId
  );

  // 正解写真がある問題
  if (correctPhoto) {
    const correctMatch = photos.find(
      (photo) => photo.name === correctPhoto
    );

    if (!correctMatch) {
      return NextResponse.json(
        { error: "正解写真が見つかりません。" },
        { status: 404 }
      );
    }

    candidates = candidates.filter(
      (photo) => photo.name !== correctPhoto
    );

    candidates = shuffle(candidates).slice(0, 29);

    candidates.push(correctMatch);
  } else {
    // 正解写真がない問題
    candidates = shuffle(candidates).slice(0, 30);
  }

  candidates = shuffle(candidates);

  const candidateUrls = candidates.map((photo) => {
    const { data: imageData } = supabaseAdmin.storage
      .from("photos")
      .getPublicUrl(`${folder}/${photo.name}`);

    return {
      name: photo.name,
      url: imageData.publicUrl,
    };
  });

  return NextResponse.json({
    participantId,
    category,
    minor,
    targetPhoto,
    correctPhoto,
    candidates: candidateUrls,
  });
}
