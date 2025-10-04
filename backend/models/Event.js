const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    date: Date,
    location: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // split attendees by role for clearer semantics
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    coordinators: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
