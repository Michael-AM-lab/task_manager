
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const taskId = Number(id);

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = ["title", "description", "priority", "status"];
    const submittedFields = Object.keys(body);

    if (
      submittedFields.length === 0 ||
      submittedFields.some(field => !allowedFields.includes(field))
    ) {
      return NextResponse.json(
        { message: "Provide valid task fields to update" },
        { status: 400 }
      );
    }

    if (
      body.title !== undefined &&
      (typeof body.title !== "string" || !body.title.trim())
    ) {
      return NextResponse.json(
        { message: "Title must be a non-empty string" },
        { status: 400 }
      );
    }

    if (
      body.description !== undefined &&
      body.description !== null &&
      typeof body.description !== "string"
    ) {
      return NextResponse.json(
        { message: "Description must be text or null" },
        { status: 400 }
      );
    }

    if (
      body.priority !== undefined &&
      !["LOW", "MEDIUM", "HIGH"].includes(body.priority)
    ) {
      return NextResponse.json(
        { message: "Invalid priority" },
        { status: 400 }
      );
    }

    if (
      body.status !== undefined &&
      !["PENDING", "IN_PROGRESS", "COMPLETED"].includes(body.status)
    ) {
      return NextResponse.json(
        { message: "Invalid status" },
        { status: 400 }
      );
    }

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...(body.title !== undefined && { title: body.title.trim() }),
        ...(body.description !== undefined && {
          description: body.description?.trim() || null
        }),
        ...(body.priority !== undefined && { priority: body.priority }),
        ...(body.status !== undefined && { status: body.status }),
      },
    });

    return NextResponse.json(task, { status: 200 });

  } catch (error) {
    console.error("Error updating task:", error);

    return NextResponse.json(
      { message: "Failed to update task" },
      { status: 500 }
    );
  }
}



export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const taskId = Number(id);

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    const deletedTask = await prisma.task.delete({
      where: {
        id: taskId,
      },
    });

    return NextResponse.json(
      {
        message: "Task deleted successfully",
        task: deletedTask,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error deleting task:", error);

    return NextResponse.json(
      { message: "Failed to delete task" },
      { status: 500 }
    );
  }
}

