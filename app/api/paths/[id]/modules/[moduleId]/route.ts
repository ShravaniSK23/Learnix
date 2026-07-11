import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { connectMongoDB } from "@/lib/mongodb";
import LearningPath from "@/models/LearningPath";

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string; moduleId: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id, moduleId } = params;

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Learning path not found." }, { status: 404 });
    }

    await connectMongoDB();

    const learningPath = await LearningPath.findById(id);

    if (!learningPath) {
      return NextResponse.json({ error: "Learning path not found." }, { status: 404 });
    }

    if (learningPath.userId.toString() !== session.user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const moduleExists = learningPath.modules.some(
      (module) => module.moduleId === moduleId
    );

    if (!moduleExists) {
      return NextResponse.json({ error: "Module not found." }, { status: 404 });
    }

    const updatedPath = await LearningPath.findOneAndUpdate(
      { _id: id, "modules.moduleId": moduleId },
      { $set: { "modules.$[module].status": "completed" } },
      {
        arrayFilters: [{ "module.moduleId": moduleId }],
        new: true,
      }
    );

    if (!updatedPath) {
      return NextResponse.json({ error: "Failed to update module." }, { status: 500 });
    }

    return NextResponse.json(updatedPath);
  } catch (error) {
    console.error("Update module status error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
