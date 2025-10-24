import ItemsSchema from "../models/itemsModel.js";

// Add a new item (admin only)
export const addItem = async (req, res) => {
  try {
    console.log("req.body:", req.body);
    console.log("req.file:", req.file);

    const { itemName, category, price, description, discount } = req.body;

    const newItem = new ItemsSchema({
      itemName,
      category,
      price,
      description,
      discount: discount || 0,
      photo: req.file?.path, // Cloudinary returns path in req.file.path
    });

    const item = await newItem.save();
    res.status(201).json({ message: "New item added successfully", item });
  } catch (error) {
    console.error("AddItem Error:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};


// Edit an existing item (admin only)
export const editItem = async (req, res) => {
  try {
    const id = req.params.id;
    const { itemName, category, price, description, discount } = req.body;

    const updateData = {
      itemName,
      category,
      price,
      description,
      discount,
    };

    // If photo is uploaded, update it
    if (req.file) {
      updateData.photo = req.file.path;
    }

    const updatedItem = await ItemsSchema.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!updatedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({ message: "Item updated successfully", item: updatedItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Remove an item (admin only)
export const removeItem = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedItem = await ItemsSchema.findByIdAndDelete(id);

    if (!deletedItem) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({ message: "Item removed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all items
export const getItems = async (req, res) => {
  try {
    const items = await ItemsSchema.find();
    res.status(200).json({ items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get item by ID
export const getItemById = async (req, res) => {
  try {
    const id = req.params.id;
    const item = await ItemsSchema.findById(id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.status(200).json({ item });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
