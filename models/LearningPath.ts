import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type ModuleStatus = "not_started" | "in_progress" | "completed";
export type ResourceType = "video" | "article";

export interface IResource {
  type: ResourceType;
  url: string;
  title: string;
  duration?: string;
  thumbnail?: string;
}

export interface IModule {
  moduleId: string;
  title: string;
  order: number;
  estimatedHours: number;
  status: ModuleStatus;
  resources: IResource[];
}

export interface ILearningPath extends Document {
  userId: Types.ObjectId;
  topic: string;
  pace: string;
  targetCompletionDate: Date;
  totalEstimatedHours: number;
  createdAt: Date;
  modules: IModule[];
}

const ResourceSchema = new Schema<IResource>(
  {
    type: {
      type: String,
      enum: ["video", "article"],
      required: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    thumbnail: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const ModuleSchema = new Schema<IModule>(
  {
    moduleId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
    },
    estimatedHours: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    resources: {
      type: [ResourceSchema],
      default: [],
    },
  },
  { _id: false }
);

const LearningPathSchema = new Schema<ILearningPath>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  topic: {
    type: String,
    required: true,
    trim: true,
  },
  pace: {
    type: String,
    required: true,
    trim: true,
  },
  targetCompletionDate: {
    type: Date,
    required: true,
  },
  totalEstimatedHours: {
    type: Number,
    required: true,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  modules: {
    type: [ModuleSchema],
    default: [],
    validate: {
      validator(modules: IModule[]) {
        const moduleIds = modules.map((module) => module.moduleId);
        return moduleIds.length === new Set(moduleIds).size;
      },
      message: "Each moduleId must be unique within a learning path.",
    },
  },
});

const LearningPath: Model<ILearningPath> =
  mongoose.models.LearningPath ||
  mongoose.model<ILearningPath>("LearningPath", LearningPathSchema);

export default LearningPath;
