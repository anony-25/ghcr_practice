package lab;

import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@SpringBootApplication
@RestController
public class Students {
    public static void main(String[] args) {
        SpringApplication.run(Students.class, args);
    }

    private final JdbcTemplate db;
    public Students(JdbcTemplate db) {
        this.db = db;
        db.execute("CREATE TABLE IF NOT EXISTS students (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL, department VARCHAR(60) NOT NULL)");
    }

    record Student(long id, String name, String department) {}

    @GetMapping("/")
    public String home() { return "Student API is running. Visit /api/students"; }

    @GetMapping("/api/students")
    public List<Student> list() {
        return db.query("SELECT * FROM students ORDER BY id DESC",
            (row, i) -> new Student(row.getLong("id"), row.getString("name"), row.getString("department")));
    }

    @PostMapping("/api/students")
    @ResponseStatus(CREATED)
    public void add(@RequestBody Student student) {
        String name = student.name(), dept = student.department();
        if (name == null || dept == null || name.isBlank() || dept.isBlank()
                || name.length() > 80 || dept.length() > 60)
            throw new ResponseStatusException(BAD_REQUEST);
        db.update("INSERT INTO students(name,department) VALUES (?,?)", name.strip(), dept.strip());
    }

    @DeleteMapping("/api/students/{id}")
    @ResponseStatus(NO_CONTENT)
    public void remove(@PathVariable long id) {
        if (db.update("DELETE FROM students WHERE id=?", id) == 0)
            throw new ResponseStatusException(NOT_FOUND);
    }
}
