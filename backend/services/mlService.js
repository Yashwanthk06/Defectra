const axios = require("axios");
const FormData = require("form-data");

const mlClient = axios.create({
    baseURL: process.env.ML_API_URL,
    timeout: 30000
});

const checkMLHealth = async () => {
    const response = await mlClient.get("/health");

    return response.data;
};

const getProducts = async () => {
    const response = await mlClient.get("/products");

    return response.data;
};

const predictImage = async (file, product) => {

    const form = new FormData();

    form.append("product", product);

    form.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype
    });

    const response = await mlClient.post(
        "/predict",
        form,
        {
            headers: form.getHeaders(),
            maxBodyLength: 11 * 1024 * 1024
        }
    );

    return response.data;
};

module.exports = {
    mlClient,
    checkMLHealth,
    getProducts,
    predictImage
};