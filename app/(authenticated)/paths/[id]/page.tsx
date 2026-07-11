import { auth } from "@/auth";
import { PathDetail } from "@/components/path-detail";
import { connectMongoDB } from "@/lib/mongodb";
import LearningPath from "@/models/LearningPath";
import { Types } from "mongoose";
import { notFound } from "next/navigation";

interface PathPageProps {
  params: { id: string };
}

export default async function PathPage({ params }: PathPageProps) {
  const session = await auth();

  if (!Types.ObjectId.isValid(params.id)) {
    notFound();
  }

  await connectMongoDB();

  const path = await LearningPath.findById(params.id).lean();

  if (!path || path.userId.toString() !== session!.user!.id) {
    notFound();
  }

  const serializedPath = {
    _id: path._id.toString(),
    topic: path.topic,
    modules: path.modules.map((module) => ({
      moduleId: module.moduleId,
      title: module.title,
      order: module.order,
      estimatedHours: module.estimatedHours,
      status: module.status,
      resources: module.resources.map((resource) => ({
        type: resource.type,
        url: resource.url,
        title: resource.title,
        duration: resource.duration,
        thumbnail: resource.thumbnail,
      })),
    })),
  };

  return <PathDetail path={serializedPath} />;
}
