import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface INote extends Document {
  userId: Types.ObjectId;
  learningPathId: Types.ObjectId;
  moduleId: string;
  content: string;
  updatedAt: Date;
}

const NoteSchema = new Schema<INote>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  learningPathId: {
    type: Schema.Types.ObjectId,
    ref: "LearningPath",
    required: true,
    index: true,
  },
  moduleId: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    default: "",
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

NoteSchema.index({ userId: 1, learningPathId: 1, moduleId: 1 }, { unique: true });

NoteSchema.pre("save", function () {
  this.updatedAt = new Date();
});

const Note: Model<INote> =
  mongoose.models.Note || mongoose.model<INote>("Note", NoteSchema);

export default Note;
