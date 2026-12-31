
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type FeedbackData = {
  isCorrect: boolean;
  feedbackType: string;
  targetPhotoUrl: string | null;
  correctPhotoUrl: string | null;
  answerPhotoUrl: string | null;
};

export default function ConfirmationPage() {
  const router = useRouter();

  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchFeedback() {
      try {
        const participantId = sessionStorage.getItem("participantId");
        const category = sessionStorage.getItem("category");
        const minor = sessionStorage.getItem("feedbackMinor");

        if (!participantId || !category || !minor) {
          setErrorMessage("必要な情報が見つかりません。");
          return;
        }

        const query = new URLSearchParams({
          participantId,
          category,
          minor,
        });

        const response = await fetch(`/api/feedback?${query}`);
        const data = await response.json();

        if (!response.ok) {
          setErrorMessage(
            data.error || "フィードバックの取得に失敗しました。"
          );
          return;
        }

        setFeedback(data);
      } catch (error) {
        console.error(error);
        setErrorMessage("データの取得中にエラーが発生しました。");
      } finally {
        setLoading(false);
      }
    }

    fetchFeedback();
  }, []);

  if (loading) {
    return (
      <main className="flex h-dvh items-center justify-center bg-white text-gray-900">
        <p>結果を読み込み中...</p>
      </main>
    );
  }

  if (errorMessage || !feedback) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-white p-4 text-gray-900">
        <p>{errorMessage || "結果を取得できませんでした。"}</p>
        <button
          type="button"
          onClick={() => router.push("/major")}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
        >
          戻る
        </button>
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-white p-2 text-gray-900">
      {/* 上部：マッチング結果 */}
      <header className="mb-1 shrink-0 rounded-lg border border-gray-300 p-2 text-center">
        <h1
          className={`text-xl font-bold ${
            feedback.isCorrect ? "text-blue-600" : "text-red-600"
          }`}
        >
          {feedback.isCorrect ? "マッチング成功！" : "マッチング失敗..."}
        </h1>
      </header>

      {/* 中央：左右分割 */}
      <section className="grid min-h-0 flex-1 grid-cols-2 gap-2">
        {/* 左側：ターゲット写真 */}
        <div className="flex min-w-0 flex-col items-center justify-center rounded-lg border border-gray-300 p-1">
          <h2 className="mb-1 shrink-0 text-sm font-semibold">
            基準となる写真
          </h2>

          <div className="flex aspect-[4/3] w-full max-h-full items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {feedback.targetPhotoUrl ? (
              <img
                src={feedback.targetPhotoUrl}
                alt="基準となる写真"
                className="h-full w-full object-contain"
              />
            ) : (
              <p className="text-xs text-gray-500">写真なし</p>
            )}
          </div>
        </div>

        {/* 右側：回答写真・正解写真 */}
        <div className="grid min-h-0 grid-rows-2 gap-2">
          {/* 右上：回答写真 */}
          <div className="flex min-h-0 flex-col items-center justify-center rounded-lg border border-gray-300 p-1">
            <h2 className="mb-1 shrink-0 text-sm font-semibold">
              回答写真
            </h2>

            <div className="flex aspect-[4/3] w-full max-h-full items-center justify-center overflow-hidden rounded-lg bg-gray-100">
              {feedback.answerPhotoUrl ? (
                <img
                  src={feedback.answerPhotoUrl}
                  alt="回答写真"
                  className="h-full w-full object-contain"
                />
              ) : (
                <p className="text-xs text-gray-500">未回答</p>
              )}
            </div>
          </div>

          {/* 右下：正解写真 */}
          <div className="flex min-h-0 flex-col items-center justify-center rounded-lg border border-gray-300 p-1">
            <h2 className="mb-1 shrink-0 text-sm font-semibold">
              正解写真
            </h2>

            <div className="flex aspect-[4/3] w-full max-h-full items-center justify-center overflow-hidden rounded-lg bg-gray-100">
              {feedback.correctPhotoUrl ? (
                <img
                  src={feedback.correctPhotoUrl}
                  alt="正解写真"
                  className="h-full w-full object-contain"
                />
              ) : (
                <p className="text-xs text-gray-500">
                  マッチする写真なし
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 下部：戻るボタン */}
      <section className="mt-1 shrink-0">
        <button
          type="button"
          onClick={() => router.push("/major")}
          className="w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
        >
          戻る
        </button>
      </section>
    </main>
  );
}
