
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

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
  const answerColumn = `q${minor}_answer_photo`;

  const { data: rawData, error } = await supabaseAdmin
    .from(tableName)
    .select(`${targetColumn}, ${correctColumn}, ${answerColumn}`)
    .eq("participant_id", Number(participantId))
    .single();

  if (error || !rawData) {
    console.error("Feedback data fetch error:", error);

    return NextResponse.json(
      { error: "フィードバックデータの取得に失敗しました。" },
      { status: 500 }
    );
  }

  const data = rawData as unknown as Record<string, string | null>;

  const targetPhoto = data[targetColumn];
  const correctPhoto = data[correctColumn];
  const answerPhoto = data[answerColumn];

  const hasMatch =
    correctPhoto !== null && correctPhoto !== "none";

  const hasAnswer =
    answerPhoto !== null && answerPhoto !== "none";

  let isCorrect = false;
  let feedbackType = "";

  if (hasMatch && hasAnswer && answerPhoto === correctPhoto) {
    isCorrect = true;
    feedbackType = "correct_match";
  } else if (hasMatch && hasAnswer) {
    feedbackType = "incorrect_match";
  } else if (hasMatch && !hasAnswer) {
    feedbackType = "no_answer_match";
  } else if (!hasMatch && hasAnswer) {
    feedbackType = "incorrect_no_match";
  } else {
    isCorrect = true;
    feedbackType = "correct_no_match";
  }

  const folder = `f_2026_tn_${category}`;

  const targetPhotoUrl = targetPhoto
    ? supabaseAdmin.storage
        .from("photos")
        .getPublicUrl(`${folder}/${targetPhoto}`).data.publicUrl
    : null;

  const correctPhotoUrl = hasMatch
    ? supabaseAdmin.storage
        .from("photos")
        .getPublicUrl(`${folder}/${correctPhoto}`).data.publicUrl
    : null;

  const answerPhotoUrl = hasAnswer
    ? supabaseAdmin.storage
        .from("photos")
        .getPublicUrl(`${folder}/${answerPhoto}`).data.publicUrl
    : null;

  return NextResponse.json({
    participantId,
    category,
    minor,
    isCorrect,
    feedbackType,
    targetPhoto,
    correctPhoto,
    answerPhoto,
    targetPhotoUrl,
    correctPhotoUrl,
    answerPhotoUrl,
  });
}
