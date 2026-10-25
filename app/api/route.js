import { ConnectDB } from "@/lib/config/db";
import TodoModel from "@/lib/models/TodoModel";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        await ConnectDB();
        const todos = await TodoModel.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ todos });
    } catch (error) {
        console.error("Failed to load todos:", error);
        return NextResponse.json(
            { message: "Unable to load todos. Check the database connection." },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { title, description } = await request.json();
        if (typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim()) {
            return NextResponse.json(
                { message: "Title and description are required." },
                { status: 400 }
            );
        }

        await ConnectDB();
        const todo = await TodoModel.create({ title, description });
        return NextResponse.json({ message: "Todo created.", todo }, { status: 201 });
    } catch (error) {
        console.error("Failed to create todo:", error);
        return NextResponse.json(
            { message: "Unable to save the todo. Check the database connection." },
            { status: 500 }
        );
    }
}

export async function DELETE(request) {
    try {
        const { id } = await request.json();
        if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
            return NextResponse.json({ message: "A valid todo ID is required." }, { status: 400 });
        }

        await ConnectDB();
        const todo = await TodoModel.findByIdAndDelete(id);
        if (!todo) {
            return NextResponse.json({ message: "Todo not found." }, { status: 404 });
        }
        return NextResponse.json({ message: "Todo deleted." });
    } catch (error) {
        console.error("Failed to delete todo:", error);
        return NextResponse.json({ message: "Unable to delete the todo." }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const { id } = await request.json();
        if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
            return NextResponse.json({ message: "A valid todo ID is required." }, { status: 400 });
        }

        await ConnectDB();
        const todo = await TodoModel.findByIdAndUpdate(
            id,
            { isCompleted: true },
            { new: true, runValidators: true }
        );
        if (!todo) {
            return NextResponse.json({ message: "Todo not found." }, { status: 404 });
        }
        return NextResponse.json({ message: "Todo updated.", todo });
    } catch (error) {
        console.error("Failed to update todo:", error);
        return NextResponse.json({ message: "Unable to update the todo." }, { status: 500 });
    }
}

