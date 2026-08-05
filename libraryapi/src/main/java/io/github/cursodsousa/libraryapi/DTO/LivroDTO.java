package io.github.cursodsousa.libraryapi.DTO;

import io.github.cursodsousa.libraryapi.Model.Autor;
import io.github.cursodsousa.libraryapi.Model.GeneroLivro;
import io.github.cursodsousa.libraryapi.Model.Livro;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Getter
@Setter
public class LivroDTO {
    private String titulo;
    private String autor;
    private LocalDate dataPublicacao;
    private BigDecimal preco;
    private GeneroLivro genero;


    public LivroDTO(GeneroLivro genero, BigDecimal preco, LocalDate dataPublicacao, Autor autor, String titulo) {
        this.genero = genero;
        this.preco = preco;
        this.dataPublicacao = dataPublicacao;
        this.autor = autor.getNome();
        this.titulo = titulo;
    }

    public LivroDTO(Livro livro) {
        this.titulo = livro.getTitulo();
        this.autor = livro.getAutor().getNome();
        this.dataPublicacao = livro.getDataPublicacao();
        this.preco = livro.getPreco();
        this.genero = livro.getGenero();

    }
}
