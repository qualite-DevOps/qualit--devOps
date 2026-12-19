import { describe, test, expect, jest, beforeEach, afterEach } from "@jest/globals";
import { MulterError } from "multer";
import AppError from "../../utils/appError.js";
import globalErrorHandler from "../../middlewares/errorHandler.js";

const makeRes = () => {
  const res = {
    status: jest.fn(() => res),
    json: jest.fn(() => res),
  };
  return res;
};

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  console.log.mockRestore();
});

describe("globalErrorHandler (P01/P02)", () => {
  test("maps an expired JWT error to 401", () => {
    const res = makeRes();
    const err = new Error("jwt expired");
    err.name = "TokenExpiredError";

    globalErrorHandler(err, {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: expect.stringMatching(/session has expired/i),
    });
  });

  test("maps a malformed or invalid JWT error to 401", () => {
    const res = makeRes();
    const err = new Error("invalid signature");
    err.name = "JsonWebTokenError";

    globalErrorHandler(err, {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: expect.stringMatching(/invalid or malformed token/i),
    });
  });

  test("keeps the status code of an AppError", () => {
    const res = makeRes();

    globalErrorHandler(new AppError("Meeting not found", 404), {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Meeting not found",
    });
  });

  test("maps a Mongoose CastError to 400", () => {
    const res = makeRes();
    const err = new Error(
      'Cast to ObjectId failed for value "nope" (type string) at path "taskId"'
    );
    err.name = "CastError";
    err.path = "taskId";
    err.value = "nope";

    globalErrorHandler(err, {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: expect.stringMatching(/invalid value for field "taskId"/i),
    });
  });

  test("falls back to 500 for unexpected errors", () => {
    const res = makeRes();

    globalErrorHandler(new Error("boom"), {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "boom",
    });
  });

  test("maps LIMIT_FILE_SIZE to 413", () => {
    const res = makeRes();

    globalErrorHandler(
      new MulterError("LIMIT_FILE_SIZE", "file"),
      {},
      res,
      () => {}
    );

    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: expect.stringMatching(/taille maximale/i),
    });
  });

  test.each([
    "LIMIT_FIELD_COUNT",
    "LIMIT_FIELD_VALUE",
    "LIMIT_PART_COUNT",
    "LIMIT_UNEXPECTED_FILE",
    "LIMIT_FILE_COUNT",
  ])("maps %s to 400", (code) => {
    const res = makeRes();

    globalErrorHandler(new MulterError(code), {}, res, () => {});

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Requête de téléversement invalide.",
    });
  });
});
