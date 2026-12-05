package io.github.cursodsousa.libraryapi.Controller;

import io.github.cursodsousa.libraryapi.DTO.LivroDTO;
import io.github.cursodsousa.libraryapi.Model.Livro;
import io.github.cursodsousa.libraryapi.Service.LivroService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/Book")
public class LivroController {
    @Autowired
    private LivroService livroServ;

    @GetMapping()
    public ResponseEntity<?> search(
            @RequestParam(required = false) String nomeLivro){

        return ResponseEntity.ok( livroServ.searchLivros(nomeLivro));

    }

    @GetMapping("/detalhes")//validar
    public ResponseEntity<?> especificationBook(
            @RequestParam(required = false) String nomeLivro){

        return ResponseEntity.ok( livroServ.searchLivros(nomeLivro));

    }
    @GetMapping("categorias")
    public ResponseEntity<?> getCategoria(){
        return ResponseEntity.ok(livroServ.categorias());
    }

    @PostMapping
    public ResponseEntity<LivroDTO> criar(@RequestBody Livro livro) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(livroServ.newBook(livro));
    }

}
