import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Post {
    id: string;
    title: string;
    content: string;
    author: {
        name: string;
        avatar: string;
    };
    category: string;
    tags: string[];
    createdAt: string;
    likes: number;
    replies: number;
    views: number;
}

export interface Reply {
    id: string;
    postId: string;
    author: {
        name: string;
        avatar: string;
    };
    content: string;
    createdAt: string;
    likes: number;
}

@Injectable({
    providedIn: 'root'
})
export class CommunityService {
    private readonly apiUrl = `${environment.apiUrl}/community`;

    constructor(private http: HttpClient) { }

    /**
     * GET /api/community/posts
     * Récupère tous les posts avec filtres optionnels.
     */
    getPosts(filters?: { category?: string; search?: string }): Observable<Post[]> {
        let params = new HttpParams();

        if (filters?.category) {
            params = params.set('category', filters.category);
        }

        if (filters?.search) {
            params = params.set('search', filters.search);
        }

        return this.http.get<Post[]>(`${this.apiUrl}/posts`, { params });
    }

    /**
     * GET /api/community/posts/{id}
     * Récupère un post par son identifiant.
     */
    getPostById(id: string): Observable<Post> {
        return this.http.get<Post>(`${this.apiUrl}/posts/${id}`);
    }

    /**
     * GET /api/community/posts/{postId}/replies
     * Récupère toutes les réponses pour un post.
     */
    getRepliesByPostId(postId: string): Observable<Reply[]> {
        return this.http.get<Reply[]>(`${this.apiUrl}/posts/${postId}/replies`);
    }

    /**
     * POST /api/community/posts
     * Crée un nouveau post.
     */
    createPost(post: Omit<Post, 'id' | 'createdAt' | 'likes' | 'replies' | 'views'>): Observable<Post> {
        return this.http.post<Post>(`${this.apiUrl}/posts`, post);
    }

    /**
     * POST /api/community/posts/{postId}/replies
     * Crée une nouvelle réponse pour un post.
     */
    createReply(postId: string, reply: Omit<Reply, 'id' | 'createdAt' | 'likes' | 'postId'>): Observable<Reply> {
        return this.http.post<Reply>(`${this.apiUrl}/posts/${postId}/replies`, reply);
    }

    /**
     * PUT /api/community/posts/{id}
     * Met à jour un post existant.
     */
    updatePost(id: string, post: Partial<Post>): Observable<Post> {
        return this.http.put<Post>(`${this.apiUrl}/posts/${id}`, post);
    }

    /**
     * DELETE /api/community/posts/{id}
     * Supprime un post par son identifiant.
     */
    deletePost(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/posts/${id}`);
    }

    /**
     * DELETE /api/community/replies/{id}
     * Supprime une réponse par son identifiant.
     */
    deleteReply(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/replies/${id}`);
    }
}
