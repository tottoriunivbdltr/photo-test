
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const participantId = searchParams.get("participantId");
  const category = searchParams.get("category");

  if (!participantId || !category) {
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

  const tableName = `participantid_questiondata_${category}`;

  const { data, error } = await supabaseAdmin
    .from(tableName)
    .select(
      "q1_answer_photo, q2_answer_photo, q3_answer_photo"
    )
    .eq("participant_id", Number(participantId))
    .single();

  if (error || !data) {
    console.error("Answered minors fetch error:", error);

    return NextResponse.json(
      { error: "回答状況の取得に失敗しました。" },
      { status: 500 }
    );
  }

  const answeredMinors = [];

  if (data.q1_answer_photo !== null) answeredMinors.push(1);
  if (data.q2_answer_photo !== null) answeredMinors.push(2);
  if (data.q3_answer_photo !== null) answeredMinors.push(3);

  return NextResponse.json({
    answeredMinors,
  });
}
