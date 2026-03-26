package com.campconnect.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.campconnect.model.Post;
import com.campconnect.model.Reply;
import com.campconnect.repository.PostRepository;
import com.campconnect.repository.ReplyRepository;

/**
 * REST Controller pour gérer les opérations de la communauté.
 * Endpoints: /api/community
 */
@RestController
@RequestMapping("/api/community")
@CrossOrigin(origins = "http://localhost:4200")
public class CommunityController {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private ReplyRepository replyRepository;

    // ==================== POST ENDPOINTS ====================

    /**
     * GET /api/community/posts
     * Récupère tous les posts avec filtres optionnels.
     */
    @GetMapping("/posts")
    public ResponseEntity<List<Post>> getAllPosts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        
        List<Post> posts;
        
        if (category != null && search != null) {
            posts = postRepository.findByCategoryAndTitleContainingIgnoreCase(category, search);
        } else if (category != null) {
            posts = postRepository.findByCategory(category);
        } else if (search != null) {
            posts = postRepository.findByTitleContainingIgnoreCase(search);
        } else {
            posts = postRepository.findAll();
        }
        
        return ResponseEntity.ok(posts);
    }

    /**
     * GET /api/community/posts/{id}
     * Récupère un post par son identifiant.
     */
    @GetMapping("/posts/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable String id) {
        Optional<Post> post = postRepository.findById(id);
        if (post.isPresent()) {
            return ResponseEntity.ok(post.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * POST /api/community/posts
     * Crée un nouveau post.
     */
    @PostMapping("/posts")
    public ResponseEntity<Post> createPost(@RequestBody Post post) {
        Post saved = postRepository.save(post);
        return ResponseEntity.ok(saved);
    }

    /**
     * PUT /api/community/posts/{id}
     * Met à jour un post existant.
     */
    @PutMapping("/posts/{id}")
    public ResponseEntity<Post> updatePost(@PathVariable String id, @RequestBody Post postDetails) {
        Optional<Post> existing = postRepository.findById(id);
        if (existing.isPresent()) {
            Post post = existing.get();
            post.setTitle(postDetails.getTitle());
            post.setContent(postDetails.getContent());
            post.setCategory(postDetails.getCategory());
            post.setTags(postDetails.getTags());
            post.setLikes(postDetails.getLikes());
            
            Post updated = postRepository.save(post);
            return ResponseEntity.ok(updated);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /api/community/posts/{id}
     * Supprime un post par son identifiant.
     */
    @DeleteMapping("/posts/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable String id) {
        if (postRepository.existsById(id)) {
            postRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // ==================== REPLY ENDPOINTS ====================

    /**
     * GET /api/community/posts/{postId}/replies
     * Récupère toutes les réponses pour un post.
     */
    @GetMapping("/posts/{postId}/replies")
    public ResponseEntity<List<Reply>> getRepliesByPostId(@PathVariable String postId) {
        List<Reply> replies = replyRepository.findByPostId(postId);
        return ResponseEntity.ok(replies);
    }

    /**
     * POST /api/community/posts/{postId}/replies
     * Crée une nouvelle réponse pour un post.
     */
    @PostMapping("/posts/{postId}/replies")
    public ResponseEntity<Reply> createReply(@PathVariable String postId, @RequestBody Reply reply) {
        reply.setPostId(postId);
        Reply saved = replyRepository.save(reply);
        
        // Incrémenter le compteur de réponses du post
        Optional<Post> post = postRepository.findById(postId);
        if (post.isPresent()) {
            Post p = post.get();
            p.setReplies(p.getReplies() + 1);
            postRepository.save(p);
        }
        
        return ResponseEntity.ok(saved);
    }

    /**
     * DELETE /api/community/replies/{id}
     * Supprime une réponse par son identifiant.
     */
    @DeleteMapping("/replies/{id}")
    public ResponseEntity<Void> deleteReply(@PathVariable String id) {
        Optional<Reply> reply = replyRepository.findById(id);
        
        if (reply.isPresent()) {
            replyRepository.deleteById(id);
            
            // Décrémenter le compteur de réponses du post
            Optional<Post> post = postRepository.findById(reply.get().getPostId());
            if (post.isPresent()) {
                Post p = post.get();
                p.setReplies(Math.max(0, p.getReplies() - 1));
                postRepository.save(p);
            }
            
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
