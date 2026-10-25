"use client"
import { Todo } from "@/Component/Todo";
import { useEffect, useState } from "react";
import React from 'react';
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface TodoRecord {
  _id: string;
  title: string;
  description: string;
  isCompleted: boolean;
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function Home() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });

  const [todoData, setTodoData] = useState<TodoRecord[]>([]);

  const deleteTodo = async (id: string) => {
    try {
      const response = await axios.delete("/api", { data: { id } });
      toast.success(response.data.message);
      setTodoData((todos) => todos.filter((todo) => todo._id !== id));
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete the todo."));
    }
  }

  const completeTodo = async (id: string) => {
    try {
      const response = await axios.put<{ message: string; todo: TodoRecord }>("/api", { id });
      toast.success(response.data.message);
      setTodoData((todos) =>
        todos.map((todo) => todo._id === id ? response.data.todo : todo)
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update the todo."));
    }
  }
    
  useEffect(() => {
    let isMounted = true;
    const loadTodos = async () => {
      try {
        const response = await axios.get<{ todos: TodoRecord[] }>("/api");
        if (isMounted) setTodoData(response.data.todos);
      } catch (error) {
        if (isMounted) {
          toast.error(getErrorMessage(error, "Unable to load todos."));
        }
      }
    };

    void loadTodos();
    return () => {
      isMounted = false;
    };
  }, []);

  const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name;
    const value = e.target.value;
    setFormData(form => ({ ...form, [name]: value }));
  }

  const onSubmitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await axios.post<{ message: string; todo: TodoRecord }>("/api", formData);
      toast.success(response.data.message);
      setTodoData((todos) => [response.data.todo, ...todos]);
      setFormData({
        title: "",
        description: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save the todo."));
    }
  }

  return (
    <>
      <ToastContainer theme="light" />
      <form onSubmit={onSubmitHandler} className="flex flex-col gap-2 w-[80%] max-w-[600px] mt-24 px-2 mx-auto">
        <input name="title" value={formData.title} onChange={onChangeHandler} type="text" placeholder="Enter your todo" required className="px-3 py-2 border-2 w-full" />
        <textarea name="description" value={formData.description} onChange={onChangeHandler} placeholder="Enter your description" className="px-3 py-2 border-2 w-full" required />

        <button type="submit" className="bg-orange-600 py-3 px-11 text-white">Add</button>

      </form>


      <div className="relative overflow-x-auto mt -24 w-[60%] mx-auto">
        <table className="w-full text-sm text-left rtl:text-right text-body">
          <thead className="text-sm text-body bg-neutral-secondary-soft border-b rounded-base border-default">
            <tr>
              <th scope="col" className="px-6 py-3 font-medium">
                Id
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Title
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Description
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {todoData.map((item, index) => {
              return (
                <Todo key={item._id} id={index} title={item.title} description={item.description} complete={item.isCompleted} mongoId={item._id} deleteTodo={deleteTodo} completeTodo={completeTodo}/>
              )
            })}
            </tbody>
        </table>
      </div>

    </>
  );
} 