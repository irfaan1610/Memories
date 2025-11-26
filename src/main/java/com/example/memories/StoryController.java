package com.example.memories;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stories")
@CrossOrigin("*")
public class StoryController {

    @Autowired
    private StoryRepository storyRepository;

    // PUBLIC: guests + logged-in users can read all stories
    @GetMapping
    public List<Story> getAllStories() {
        return storyRepository.findAll();
    }

    // POST: should be used only by logged-in users (frontend sends userId)
    @PostMapping
    public ResponseEntity<?> createStory(@RequestBody Story story) {

        if (story.getUserId() == null) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", "You must be logged in to post stories"));
        }

        if (story.getTitle() == null || story.getContent() == null ||
            story.getLatitude() == null || story.getLongitude() == null) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", "Missing required fields"));
        }

        Story saved = storyRepository.save(story);
        return ResponseEntity.ok(saved);
    }
}
