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
  const { data: rawData, error } = await supabaseAdmin
    .from(tableName)
    .select(`${targetColumn}, ${correctColumn}`)
    .eq("participant_id", Number(participantId))
    .single();

  const data = rawData as Record<string, string | null> | null;
  
  if (error) {
    console.error("Question data fetch error:", error);

    return NextResponse.json(
      { error: "問題データの取得に失敗しました。" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "問題データが見つかりません。" },
      { status: 404 }
    );
  }


  const folder = `f_2026_tn_${category}`;

  const { data: targetImage } = supabaseAdmin.storage
    .from("photos")
    .getPublicUrl(`${folder}/${data[targetColumn]}`);

  return NextResponse.json({
    participantId,
    category,
    minor,
    targetPhoto: data[targetColumn],
    correctPhoto: data[correctColumn],
    targetPhotoUrl: targetImage.publicUrl,
  });
}