const multer = require("multer");

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, cb) => {

        if (!allowedTypes.includes(file.mimetype)) {
            const error = new Error(
                "Only JPEG, PNG and WEBP images are supported"
            );

            error.status = 400;

            return cb(error);
        }

        cb(null, true);
    }
});

module.exports = upload;