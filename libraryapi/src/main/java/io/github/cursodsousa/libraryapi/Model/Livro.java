package io.github.cursodsousa.libraryapi.Model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Data//{@getter, @setter, toString, EqulsAndHAshCode, REquiredAngsConstrutor}
@NoArgsConstructor
@AllArgsConstructor
public class Livro {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(length = 20, nullable = false, unique = true)
    private String isbn;
    @Column(length = 120, nullable = false)
    private String titulo;
    @ManyToOne(cascade = {CascadeType.PERSIST, CascadeType.MERGE})//persist me permite salvar apenas apenas o livro,
    // se o autor não existir ele é salvo pela jpa
    @JoinColumn(name= "id_autor", nullable = false)
    private Autor autor;
    @Column(nullable = false)
    private LocalDate dataPublicacao;
    @Column(precision =18, scale = 2)
    private BigDecimal preco;
    @Enumerated(EnumType.STRING)
    @Column(length = 16)
    private GeneroLivro genero;


}
