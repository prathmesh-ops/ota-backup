import Api from "@/services/ApiServices";
import { createContext, useContext, useState, useEffect } from "react";

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  coverImage?: string;
  createdAt: string;
  authorName?:any;
  authorImage?:any;
  category?:any;
}

interface BlogContextType {
  posts: BlogPost[];
  loading: boolean;
  error: string | null;
  getPost: (id: string) => BlogPost | undefined;
  addPost: (post: Omit<BlogPost, "id" | "createdAt" | "updatedAt">) => void;
  updatePost: (id: string, post: Partial<BlogPost>) => void;
  deletePost: (id: string) => void;
  allPost:any;
}

// Mock data for initial state
const initialPosts: BlogPost[] = [
  {
    id: "1",
    title: "Basic how to convince your client comfortly",
    excerpt: "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
    coverImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2670&auto=format&fit=crop",
    authorName: "Kianna Press",
    authorImage: "https://randomuser.me/api/portraits/men/12.jpg",
    category: "marketing",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "5 Ways to Improve Your Digital Marketing Strategy",
    excerpt: "Discover the most effective techniques to enhance your online presence and reach more customers.",
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop",
    authorName: "Alex Johnson",
    authorImage: "https://randomuser.me/api/portraits/women/44.jpg",
    category: "digital",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "The Future of Content Creation in 2025",
    excerpt: "Exploring emerging trends and technologies that will shape content creation in the coming years.",
    coverImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=2670&auto=format&fit=crop",
    authorName: "Samuel Parker",
    authorImage: "https://randomuser.me/api/portraits/men/32.jpg",
    category: "content",
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Building Customer Trust Through Authentic Communication",
    excerpt: "Learn how transparency and authenticity can help you establish lasting relationships with your audience.",
    coverImage: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?q=80&w=2670&auto=format&fit=crop",
    authorName: "Maya Rodriguez",
    authorImage: "https://randomuser.me/api/portraits/women/68.jpg",
    category: "business",
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "5 Ways to Improve Your Digital Marketing Strategy",
    excerpt: "Discover the most effective techniques to enhance your online presence and reach more customers.",
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop",
    authorName: "Alex Johnson",
    authorImage: "https://randomuser.me/api/portraits/women/44.jpg",
    category: "digital",
    createdAt: new Date().toISOString(),
  },
];

// Custom Hook: useBlog
export const useBlog = (): BlogContextType => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const allPost=async()=>{
    try{
      const response =await Api.getAllPost();
      if(response.status){
        setPosts(response.data)
      }
    }catch(err){

    }
  }

  // Save posts to localStorage whenever they change
  useEffect(() => {
    allPost();
  }, []);

  const getPost = (id: string) =>posts && posts.find((post) => post.id === id);

  const addPost = (post: Omit<BlogPost, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString();
    const newPost: BlogPost = {
      ...post,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: now,
    };
    //@ts-ignore
    setPosts((prev) => [newPost, ...prev]);
  };

  const updatePost = (id: string, updates: Partial<BlogPost>) => {
    setPosts((prev) =>
    //@ts-ignore
      prev.map((post) =>
        post.id === id ? { ...post, ...updates, updatedAt: new Date().toISOString() } : post
      )
    );
  };

  const deletePost = (id: string) => {
    //@ts-ignore
    setPosts((prev) => prev.filter((post) => post.id !== id));
  };

  return { posts, loading, error, getPost,allPost, addPost, updatePost, deletePost };
};
