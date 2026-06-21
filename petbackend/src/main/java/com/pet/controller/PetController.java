package com.pet.controller;

import com.pet.entity.Pet;
import com.pet.service.PetService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/pet")
public class PetController {

    @Resource
    private PetService petService;

    /** 列表 */
    @GetMapping("/list/{userId}")
    public Map<String, Object> list(@PathVariable Integer userId) {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("msg", "获取成功");
        res.put("data", petService.getPetList(userId));
        return res;
    }

    /** 列表别名（兼容 query 参数） */
    @GetMapping("/list")
    public Map<String, Object> listByParam(@RequestParam Integer userId) {
        return list(userId);
    }

    /** 添加 */
    @PostMapping
    public Map<String, Object> add(@RequestBody Pet pet) {
        Map<String, Object> res = new HashMap<>();
        if (pet.getName() == null || pet.getName().isEmpty()) {
            res.put("code", 400); res.put("msg", "宠物名不能为空"); return res;
        }
        int rows = petService.addPet(pet);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "添加成功" : "添加失败");
        return res;
    }

    /** 修改 */
    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Integer id, @RequestBody Pet pet) {
        Map<String, Object> res = new HashMap<>();
        pet.setId(id);
        int rows = petService.updatePet(pet);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "修改成功" : "修改失败");
        return res;
    }

    /** 删除 */
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        Map<String, Object> res = new HashMap<>();
        int rows = petService.deletePet(id);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "删除成功" : "删除失败");
        return res;
    }
}
