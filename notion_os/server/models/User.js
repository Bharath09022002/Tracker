const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    isAdmin: { type: Boolean, default: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    settings: {
        whatsappEnabled: { type: Boolean, default: false },
        whatsappPhone: { type: String },  // User's phone number for receiving messages
        whatsappBriefing: {
            enabled: { type: Boolean, default: true },
            time: { type: String, default: '08:00' } // HH:MM format
        },
        whatsappReview: {
            enabled: { type: Boolean, default: true },
            time: { type: String, default: '20:00' } // HH:MM format
        }
        // API key now comes from env (WHATSAPP_API_KEY)
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
