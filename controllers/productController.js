const Product = require("../models/Product");

exports.createProduct = async (req, res) => {
  const { name, price, description, category } = req.body;

  if (!name || !price || !description || !category)
    return res.status(400).json({ message: "All fields required" });

  const imagePath = req.file ? req.file.path : null;

  const product = await Product.create({
    name,
    price,
    description,
    category,
    image: imagePath
  });

  res.status(201).json(product);
};

exports.getProducts = async (req, res) => {
  const { keyword, category, sort, page = 1, limit = 5 } = req.query;

  let query = {};

  if (keyword)
    query.name = { $regex: keyword, $options: "i" };

  if (category)
    query.category = category;

  let productsQuery = Product.find(query);

  if (sort)
    productsQuery = productsQuery.sort(sort);

  const total = await Product.countDocuments(query);

  const products = await productsQuery
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    products
  });
};

exports.getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product)
    return res.status(404).json({ message: "Product not found" });

  res.json(product);
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!product)
    return res.status(404).json({ message: "Product not found" });

  res.json(product);
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product)
    return res.status(404).json({ message: "Product not found" });

  res.json({ message: "Product deleted successfully" });
};