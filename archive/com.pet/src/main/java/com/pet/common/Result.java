package com.pet.common;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Result extends HashMap<String, Object> {

    public static Result ok() {
        Result r = new Result();
        r.put("code", 200);
        r.put("msg", "success");
        return r;
    }

    public static Result ok(String key, Object value) {
        Result r = new Result();
        r.put("code", 200);
        r.put("msg", "success");
        r.put(key, value);
        return r;
    }

    public static Result ok(Map<String, Object> data) {
        Result r = new Result();
        r.put("code", 200);
        r.put("msg", "success");
        r.putAll(data);
        return r;
    }

    public static Result fail(int code, String msg) {
        Result r = new Result();
        r.put("code", code);
        r.put("msg", msg);
        return r;
    }
}
