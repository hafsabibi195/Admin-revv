import { getFunctions, httpsCallable } from "firebase/functions";
import app from "./config";

let functionsInstance = null;

function getFunctionsInstance() {
  if (!functionsInstance) {
    functionsInstance = getFunctions(app);
  }
  return functionsInstance;
}

export const deleteAuthUser = (data) => {
  try {
    const functions = getFunctionsInstance();
    const fn = httpsCallable(functions, "deleteAuthUser");
    return fn(data);
  } catch (e) {
    console.warn("deleteAuthUser not available:", e.message);
    return Promise.resolve({ data: { success: false } });
  }
};