import { Question } from "../types";

export const generateQuizQuestions = async (topic: string): Promise<Question[]> => {
  try {
    const response = await fetch("/api/generate-quiz", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ topic }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    return data.questions;
  } catch (error) {
    console.error("API Request Error:", error);
    throw error;
  }
};
