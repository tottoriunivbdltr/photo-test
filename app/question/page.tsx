
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Candidate = {
  name: string;
  url: string;
};

export default function QuestionPage() {
  
  const router = useRouter();
  const [targetPhotoUrl, setTargetPhotoUrl] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [keptPhotos, setKeptPhotos] = useState<Candidate[]>([]);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [keepMessage, setKeepMessage] = useState("");
  const [answerMessage, setAnswerMessage] = useState("");
  const [answered, setAnswered] = useState(false);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    async function fetchQuestion() {
      try {
        const participantId = sessionStorage.getItem("participantId");
        const category = sessionStorage.getItem("category");
        const minor = sessionStorage.getItem("minor");

        if (!participantId || !category || !minor) {
          setErrorMessage("必要な情報が取得できません。");
          return;
        }

        const query = `participantId=${participantId}&category=${category}&minor=${minor}`;

        const targetResponse = await fetch(`/api/questions?${query}`);
        const targetData = await targetResponse.json();

        if (!targetResponse.ok) {
          setErrorMessage(
            targetData.error || "問題データの取得に失敗しました。"
          );
          return;
        }

        setTargetPhotoUrl(targetData.targetPhotoUrl);

        const candidateResponse = await fetch(`/api/candidates?${query}`);
        const candidateData = await candidateResponse.json();

        if (!candidateResponse.ok) {
          setErrorMessage(
            candidateData.error || "候補画像の取得に失敗しました。"
          );
          return;
        }

        setCandidates(candidateData.candidates);
        startTimeRef.current = performance.now();
      } catch (error) {
        console.error(error);
        setErrorMessage("データ取得中にエラーが発生しました。");
      } finally {
        setLoading(false);
      }
    }

    fetchQuestion();
  }, []);

  const currentCandidate = candidates[currentIndex];

  function goPrevious() {
    setCurrentIndex((index) =>
      index === 0 ? candidates.length - 1 : index - 1
    );
    setKeepMessage("");
  }

  function goNext() {
    setCurrentIndex((index) =>
      index === candidates.length - 1 ? 0 : index + 1
    );
    setKeepMessage("");
  }

  function keepCurrentPhoto() {
    if (!currentCandidate || answered) return;

    if (keptPhotos.some((photo) => photo.name === currentCandidate.name)) {
      setKeepMessage("この写真はすでにキープされています。");
      return;
    }

    if (keptPhotos.length >= 3) {
      setKeepMessage("キープできる写真は最大3枚です。");
      return;
    }

    setKeptPhotos((photos) => [...photos, currentCandidate]);
    setKeepMessage("写真をキープしました。");
  }

  function removeKeptPhoto(name: string) {
    if (answered) return;

    setKeptPhotos((photos) => photos.filter((photo) => photo.name !== name));

    if (selectedAnswer === name) {
      setSelectedAnswer(null);
    }

    setKeepMessage("");
  }

  async function submitAnswer() {
    if (answered) return;
    if (startTimeRef.current === null) {
      setAnswerMessage("時間計測が開始されていません。");
      return;
    }

    const answerTime =
      (performance.now() - startTimeRef.current) / 1000;

    if (keptPhotos.length > 0 && !selectedAnswer) {
      setAnswerMessage("回答する写真を1枚選択してください。");
      return;
    }

    try {
      const participantId = sessionStorage.getItem("participantId");
      const category = sessionStorage.getItem("category");
      const minor = sessionStorage.getItem("minor");

      if (!participantId || !category || !minor) {
        setAnswerMessage("必要な情報が取得できません。");
        return;
      }

      const response = await fetch("/api/answers", {
        method: "POST",
        headers: {
         "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participantId: Number(participantId),
          category,
          minor: Number(minor),
          answerPhoto: selectedAnswer,
          answerTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAnswerMessage(
          data.error || "回答の保存に失敗しました。"
        );
        return;
      }

      setAnswerMessage("回答を確定しました。");
      setAnswered(true);
      sessionStorage.setItem("feedbackMinor", minor);
      router.push("/confirmation");
    } catch (error) {
      console.error(error);
      setAnswerMessage("回答の送信中にエラーが発生しました。");
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-white p-2 text-gray-900">
      {/* 上半分：左右2分割 */}
      <section className="grid min-h-[40vh] grid-cols-2 gap-2">
        {/* ターゲット画像 */}
        <div className="flex min-w-0 flex-col items-center rounded-lg border border-gray-300 p-1">
          <h2 className="mb-1 text-center text-base font-semibold">
            ターゲット画像
          </h2>

          <div className="flex aspect-[4/3] w-full max-w-[480px] items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {loading ? (
              <p>読み込み中...</p>
            ) : errorMessage ? (
              <p className="text-sm text-red-600">{errorMessage}</p>
            ) : (
              <img
                src={targetPhotoUrl}
                alt="ターゲット画像"
                className="h-full w-full object-contain"
              />
            )}
          </div>
        </div>

        {/* 候補画像 */}
        <div className="flex min-w-0 flex-col items-center rounded-lg border border-gray-300 p-1">
          <h2 className="mb-1 text-center text-base font-semibold">
            候補画像
          </h2>

          <div className="flex aspect-[4/3] w-full max-w-[480px] items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {loading ? (
              <p>読み込み中...</p>
            ) : errorMessage ? (
              <p className="text-sm text-red-600">{errorMessage}</p>
            ) : currentCandidate ? (
              <img
                src={currentCandidate.url}
                alt={`候補画像 ${currentIndex + 1}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <p>候補画像がありません</p>
            )}
          </div>

          <p className="mt-1 text-sm">
            {candidates.length > 0
              ? `${currentIndex + 1} / ${candidates.length}`
              : ""}
          </p>

          <div className="mt-1 grid w-full grid-cols-3 gap-1">
            <button
              type="button"
              onClick={goPrevious}
              disabled={candidates.length === 0 || answered}
              className="rounded-lg bg-gray-600 px-1 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              前へ
            </button>

            <button
              type="button"
              onClick={keepCurrentPhoto}
              disabled={!currentCandidate || answered}
              className="rounded-lg bg-blue-600 px-1 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              キープ
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={candidates.length === 0 || answered}
              className="rounded-lg bg-gray-600 px-1 py-2 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              次へ
            </button>
          </div>

          {keepMessage && (
            <p className="mt-1 text-center text-xs text-blue-700">
              {keepMessage}
            </p>
          )}
        </div>
      </section>

      {/* キープスロット */}
      <section className="mt-2 grid flex-1 grid-cols-3 gap-2">
        {[0, 1, 2].map((slot) => {
          const photo = keptPhotos[slot];

          return (
            <div
              key={slot}
              className="flex min-w-0 flex-col items-center rounded-lg border border-gray-300 p-1"
            >
              <h2 className="mb-1 text-center text-sm font-semibold">
                キープ {slot + 1}
              </h2>

              <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                {photo ? (
                  <img
                    src={photo.url}
                    alt={`キープ写真 ${slot + 1}`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <p className="text-center text-xs text-gray-500">
                    キープ画像表示スペース
                  </p>
                )}
              </div>

              <div className="mt-1 grid w-full grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => photo && setSelectedAnswer(photo.name)}
                  disabled={!photo || answered}
                  className={`rounded-lg px-1 py-2 text-xs font-semibold text-white disabled:bg-gray-300 ${
                    selectedAnswer === photo?.name
                      ? "bg-green-600"
                      : "bg-blue-600"
                  }`}
                >
                  {selectedAnswer === photo?.name
                    ? "回答に選択中"
                    : "回答に選ぶ"}
                </button>

                <button
                  type="button"
                  onClick={() => photo && removeKeptPhoto(photo.name)}
                  disabled={!photo || answered}
                  className="rounded-lg bg-gray-500 px-1 py-2 text-xs font-semibold text-white disabled:bg-gray-300"
                >
                  キープから外す
                </button>
              </div>
            </div>
          );
        })}
      </section>


      {/* 回答ボタン */}
      <section className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={submitAnswer}
          disabled={!selectedAnswer || answered}
          className="rounded-lg bg-green-600 px-2 py-3 text-sm font-semibold text-white disabled:bg-gray-300"
        >
          選択した写真を回答する
        </button>

        <button
          type="button"
          onClick={submitAnswer}
          disabled={keptPhotos.length !== 0 || answered}
          className="rounded-lg bg-red-600 px-2 py-3 text-sm font-semibold text-white disabled:bg-gray-300"
        >
          一致する写真なし
        </button>
      </section>

      {answerMessage && (
        <p className="mt-2 text-center text-sm font-semibold text-blue-700">
          {answerMessage}
        </p>
      )}
    </main>
  );
}
