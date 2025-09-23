package com.example.discussionboard.controller;

import com.example.discussionboard.model.Post;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "*")  // allow frontend to call API
public class PostController {

    private final List<Post> posts = new ArrayList<>();

    // Add a new post
    @PostMapping
    public Post addPost(@RequestBody Post post) {
        posts.add(post);
        return post;
    }

    // Get all posts
    @GetMapping
    public List<Post> getPosts() {
        return posts;
    }
}
