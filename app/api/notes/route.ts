import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { connectMongoDB } from "@/lib/mongodb";
import Note from "@/models/Note";
import LearningPath from "@/models/LearningPath";

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const moduleId = searchParams.get("moduleId");
    const learningPathId = searchParams.get("learningPathId");

    if (!moduleId || !learningPathId) {
      return NextResponse.json(
        { error: "moduleId and learningPathId are required query parameters." },
        { status: 400 }
      );
    }

    if (!Types.ObjectId.isValid(learningPathId)) {
      return NextResponse.json(
        { error: "Invalid learningPathId." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) {
      return NextResponse.json(
        { error: "Learning path not found." },
        { status: 404 }
      );
    }

    if (learningPath.userId.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Forbidden." },
        { status: 403 }
      );
    }

    const moduleExists = learningPath.modules.some(
      (m) => m.moduleId === moduleId
    );
    if (!moduleExists) {
      return NextResponse.json(
        { error: "Module not found." },
        { status: 404 }
      );
    }

    const note = await Note.findOne({
      userId: new Types.ObjectId(session.user.id),
      learningPathId: new Types.ObjectId(learningPathId),
      moduleId: moduleId,
    });

    return NextResponse.json({ content: note ? note.content : "" });
  } catch (error) {
    console.error("Get note error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const { learningPathId, moduleId, content } = body;

    if (!learningPathId || !moduleId || content === undefined) {
      return NextResponse.json(
        { error: "learningPathId, moduleId, and content are required." },
        { status: 400 }
      );
    }

    if (!Types.ObjectId.isValid(learningPathId)) {
      return NextResponse.json(
        { error: "Invalid learningPathId." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const learningPath = await LearningPath.findById(learningPathId);
    if (!learningPath) {
      return NextResponse.json(
        { error: "Learning path not found." },
        { status: 404 }
      );
    }

    if (learningPath.userId.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Forbidden." },
        { status: 403 }
      );
    }

    const moduleExists = learningPath.modules.some(
      (m) => m.moduleId === moduleId
    );
    if (!moduleExists) {
      return NextResponse.json(
        { error: "Module not found." },
        { status: 404 }
      );
    }

    // Use findOneAndUpdate with upsert to prevent unique constraint failures
    const updatedNote = await Note.findOneAndUpdate(
      {
        userId: new Types.ObjectId(session.user.id),
        learningPathId: new Types.ObjectId(learningPathId),
        moduleId: moduleId,
      },
      {
        content: content,
        updatedAt: new Date(),
      },
      {
        upsert: true,
        new: true,
      }
    );

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error("Update note error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
