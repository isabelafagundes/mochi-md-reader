# Empréstimos em Rust

Cada valor tem um dono. Quando o dono sai de escopo, o valor é liberado.

## Regras

1. Pode haver muitas referências `&T` ao mesmo tempo
2. Ou uma única referência `&mut T`
3. Uma referência nunca vive mais que o valor

## Exemplo

```rust
fn tamanho(s: &String) -> usize {
    s.len()
}
```

O compilador reclama cedo, o que é chato no começo e um alívio depois.
