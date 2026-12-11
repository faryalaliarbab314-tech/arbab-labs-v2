const mongoose = require("mongoose");

const lectureSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },

    videoUrl: {
        type: String,
        required: true,
    },

    duration: {
        type: String,
        default: "0 min",
    },

    description: {
        type: String,
    },

    isFree: {
        type: Boolean,
        default: false,
    },
});

const sectionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },

    lectures: [lectureSchema],
});

const courseSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
    },

    slug: {
        type: String,
        required: true,
        unique: true,
    },

    category: {
        type: String,
        required: true,
    },

    description: {
        type: String,
        required: true,
    },

    thumbnail: {
        url: String,
        filename: String,
    },

    level: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced"],
    },

    duration: {
        type: String,
    },

    totalLectures: {
        type: Number,
    },

    totalStudents: {
        type: Number,
        default: 0,
    },

    rating: {
        type: Number,
        default: 5,
    },

    instructor: {
        type: String,
        default: "Arbab Labs",
    },

    price: {
        type: Number,
        default: 0,
    },

    language: {
        type: String,
        default: "English",
    },

    certificate: {
        type: Boolean,
        default: true,
    },

    requirements: [
        {
            type: String,
        },
    ],

    whatYouWillLearn: [
        {
            type: String,
        },
    ],

    projects: [
        {
            type: String,
        },
    ],

    sections: [sectionSchema],

}, {
    timestamps: true,
});

module.exports = mongoose.model("Course", courseSchema);