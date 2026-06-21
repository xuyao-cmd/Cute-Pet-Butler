package com.pet.controller;

import com.pet.entity.Note;
import com.pet.mapper.NoteMapper;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.Map;

@RestController
@RequestMapping("/note")
public class NoteController {
    @Resource
    NoteMapper noteMapper;

    @PostMapping("/add")
    public Map add(@RequestBody Note note) {
        noteMapper.insert(note);
        return Map.of("success", true);
    }

    @GetMapping("/list")
    public Map list(Integer petId) {
        return Map.of("list", noteMapper.getByPetId(petId));
    }
}
