package com.pet.mapper;

import com.pet.entity.Note;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Select;
import java.util.List;

public interface NoteMapper {
    @Insert("INSERT INTO note(pet_id,content) VALUES(#{petId},#{content})")
    int insert(Note note);

    @Select("SELECT * FROM note WHERE pet_id=#{petId} ORDER BY create_time DESC")
    List<Note> getByPetId(Integer petId);
}
