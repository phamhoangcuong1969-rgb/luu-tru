import { Question } from "../types";

const getApiUrl = (path: string): string => {
  if (typeof window === "undefined") return path;
  const origin = window.location.origin;
  // If running inside Capacitor (capacitor://localhost, http://localhost with no dev port, or file://)
  if (
    origin.startsWith("capacitor://") || 
    origin.startsWith("file://") || 
    (origin.startsWith("http://localhost") && !window.location.port)
  ) {
    // Connect to the deployed production backend on Cloud Run
    return `https://ais-pre-fnydu5r5kzqsg4gkp6kz4s-847832477453.asia-southeast1.run.app${path}`;
  }
  return path;
};

export const generateQuizQuestions = async (topic: string): Promise<Question[]> => {
  try {
    const response = await fetch(getApiUrl("/api/generate-quiz"), {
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

