
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const tasks = await prisma.task.findMany();

    return NextResponse.json(tasks, {
      status: 200,
    });

  } catch (error) {
    console.error("Error fetching tasks:", error);

    return NextResponse.json(
      { message: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { title, description, priority } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { message: "Task title is required" },
        { status: 400 }
      );
    }

    
    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority ?? "MEDIUM",
      },
    });

    return NextResponse.json(task, {
      status: 201,
    });

  } catch (error) {
    console.error("Error creating task:", error);

    return NextResponse.json(
      { message: "Failed to create task" },
      { status: 500 }
    );
  }
}

