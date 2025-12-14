export const errorHandlerMiddleware = (err, req, res, next) => {
  err.message = err.message || "Internal_server_error";
  err.statusCode = err.statusCode || 500;
  res.status(err.statusCode).json({ success: false, error: err.message });
};

export const handleUncaughtError = () => {
  process.on("uncaughtException", (err) => {
    console.log(`Error: ${err}`);
  });
};
