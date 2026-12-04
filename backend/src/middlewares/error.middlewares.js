const errorMiddleware = (error, req, res, next) => {
    console.error(error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500
                ? "Something went wrong. Please try again later."
                : error.message,
    });
};

export default errorMiddleware;