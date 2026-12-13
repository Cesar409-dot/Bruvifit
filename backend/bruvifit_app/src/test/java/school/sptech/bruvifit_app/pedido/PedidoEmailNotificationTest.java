package school.sptech.bruvifit_app.pedido;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import school.sptech.bruvifit_app.alerta.ResendEmailService;
import school.sptech.bruvifit_app.cliente.Cliente;
import school.sptech.bruvifit_app.cliente.ClienteRepository;
import school.sptech.bruvifit_app.estoque.EstoqueRepository;
import school.sptech.bruvifit_app.estoque.EstoqueService;
import school.sptech.bruvifit_app.financeiro.FinanceiroRepository;
import school.sptech.bruvifit_app.itempedido.ItemPedidoRepository;
import school.sptech.bruvifit_app.itempedido.ItemPedidoService;
import school.sptech.bruvifit_app.pedido.request.PedidoComItensRequest;
import school.sptech.bruvifit_app.produto.Produto;
import school.sptech.bruvifit_app.usuario.Usuario;
import school.sptech.bruvifit_app.usuario.UsuarioRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PedidoEmailNotificationTest {
    private final PedidoRepository pedidos = mock(PedidoRepository.class);
    private final ItemPedidoRepository itens = mock(ItemPedidoRepository.class);
    private final ItemPedidoService itemService = mock(ItemPedidoService.class);
    private final ClienteRepository clientes = mock(ClienteRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final EstoqueService estoque = mock(EstoqueService.class);
    private final EstoqueRepository movimentos = mock(EstoqueRepository.class);
    private final FinanceiroRepository financeiros = mock(FinanceiroRepository.class);
    private final ResendEmailService email = mock(ResendEmailService.class);
    private final PedidoService service = new PedidoService(pedidos, itens, itemService, clientes, usuarios,
            estoque, movimentos, financeiros, email);

    @AfterEach
    void limparContexto() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
        org.springframework.security.core.context.SecurityContextHolder.clearContext();
    }

    @Test
    void enviaUmEmailComTodosOsItensSomenteDepoisDoCommit() {
        prepararPedido(true);
        TransactionSynchronizationManager.initSynchronization();

        Pedido salvo = service.cadastrarComItens(pedidoRequest());

        assertEquals(25, salvo.getId());
        verifyNoInteractions(email);
        TransactionSynchronizationManager.getSynchronizations().forEach(sync -> sync.afterCommit());

        verify(email).enviarNovaVenda("loja@example.test", "Cliente Teste", List.of(
                new ResendEmailService.ItemEmailVenda("Camiseta", 2),
                new ResendEmailService.ItemEmailVenda("Calça", 1)),
                new BigDecimal("70.00"), LocalDateTime.of(2026, 11, 28, 10, 30));
    }

    @Test
    void naoEnviaQuandoPreferenciaEstaDesativada() {
        prepararPedido(false);
        TransactionSynchronizationManager.initSynchronization();

        service.cadastrarComItens(pedidoRequest());

        TransactionSynchronizationManager.getSynchronizations().forEach(sync -> sync.afterCommit());
        verifyNoInteractions(email);
    }

    @Test
    void administradorPodeVenderProdutosAtribuidosAOutroResponsavel() {
        prepararPedido(true);
        Usuario admin = new Usuario(); admin.setId(1); admin.setEmail("loja@example.test");
        admin.setAtivo(true); admin.setAprovado(true); admin.setNotificacoesEmail(true);
        admin.setCargo(Usuario.Cargo.ADMINISTRADOR);
        when(usuarios.findByEmail("loja@example.test")).thenReturn(Optional.of(admin));
        when(estoque.bloquearProduto(7)).thenReturn(produto(7, 55, "Camiseta", "20.00"));
        when(estoque.bloquearProduto(8)).thenReturn(produto(8, 66, "Calça", "30.00"));
        TransactionSynchronizationManager.initSynchronization();

        service.cadastrarComItens(pedidoRequest());

        TransactionSynchronizationManager.getSynchronizations().forEach(sync -> sync.afterCommit());
        verify(email).enviarNovaVenda(eq("loja@example.test"), eq("Cliente Teste"), anyList(),
                eq(new BigDecimal("70.00")), eq(LocalDateTime.of(2026, 11, 28, 10, 30)));
    }

    private void prepararPedido(boolean habilitadas) {
        var auth = new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                "loja@example.test", "", List.of(() -> "ROLE_USER"));
        org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(auth);
        Usuario usuario = new Usuario(); usuario.setId(1); usuario.setEmail("loja@example.test");
        usuario.setAtivo(true); usuario.setAprovado(true); usuario.setNotificacoesEmail(habilitadas);
        when(usuarios.findByEmail("loja@example.test")).thenReturn(Optional.of(usuario));
        when(pedidos.findByChaveRequisicao(any())).thenReturn(Optional.empty());

        Cliente cliente = new Cliente(); cliente.setId(9); cliente.setNome("Cliente Teste"); cliente.setAtivo(true);
        when(clientes.findById(9)).thenReturn(Optional.of(cliente));
        when(estoque.bloquearProduto(7)).thenReturn(produto(7, 1, "Camiseta", "20.00"));
        when(estoque.bloquearProduto(8)).thenReturn(produto(8, 1, "Calça", "30.00"));
        when(pedidos.saveAndFlush(any(Pedido.class))).thenAnswer(invocation -> {
            Pedido pedido = invocation.getArgument(0); pedido.setId(25); return pedido;
        });
        when(pedidos.save(any(Pedido.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(itens.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(estoque.movimentarPedido(any(), any(), any(), any(), any())).thenReturn(null);
    }

    private PedidoComItensRequest pedidoRequest() {
        PedidoComItensRequest request = new PedidoComItensRequest();
        request.setChaveRequisicao(UUID.randomUUID().toString());
        request.setDataPedido(LocalDateTime.of(2026, 11, 28, 10, 30));
        request.setStatus("PENDENTE"); request.setFormaPagamento("PIX");
        request.setClienteId(9); request.setUsuarioId(1);
        var camiseta = new PedidoComItensRequest.ItemPedidoResumidoRequest();
        camiseta.setProdutoId(7); camiseta.setQuantidade(2); camiseta.setPrecoUnitario(new BigDecimal("20.00"));
        var calca = new PedidoComItensRequest.ItemPedidoResumidoRequest();
        calca.setProdutoId(8); calca.setQuantidade(1); calca.setPrecoUnitario(new BigDecimal("30.00"));
        request.setItens(List.of(camiseta, calca));
        return request;
    }

    private Produto produto(int id, int responsavelId, String nome, String preco) {
        Produto produto = new Produto(); produto.setId(id); produto.setResponsavelId(responsavelId);
        produto.setNome(nome); produto.setPrecoVenda(new BigDecimal(preco)); produto.setAtivo(true);
        produto.setSaldoEstoque(10); produto.setEstoqueMinimo(1);
        return produto;
    }
}
