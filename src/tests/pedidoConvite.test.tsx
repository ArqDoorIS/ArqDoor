/**
 * Link do pedido (10/12/2026): o cliente manda o pedido pelo WhatsApp a um profissional.
 * A página mostra o resumo sem nome do cliente, só deixa aceitar, pede a conta de profissional
 * e termina na tela obrigatória de baixar o app. No iPhone (opção b), não deixa aceitar.
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import * as queryClientLib from "@/lib/queryClient";
import PedidoConvitePublic from "../pages/PedidoConvitePublic";
import { linkDoApp, linkDoAppParaConvite } from "@/lib/invite-app-link";
import { diasDesde, ehIphone, IPHONE_PODE_ACEITAR } from "@/features/pedido-convite/textos";

vi.mock("wouter", () => ({
  useParams: () => ({ token: "tok" }),
  useLocation: () => ["/pedido-convite/tok", vi.fn()],
}));
vi.mock("@react-oauth/google", () => ({ useGoogleLogin: () => vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

let mockUser: any = null;
const mockLogout = vi.fn();
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: mockUser, isLoggedIn: !!mockUser, logout: mockLogout, login: vi.fn(), loginWithGoogle: vi.fn(), updateUserLocal: vi.fn() }),
}));

type Resp = { status?: number; body: unknown };
let rotas: Record<string, Resp> = {};
const chamadas: string[] = [];
function api() {
  vi.spyOn(queryClientLib, "apiRequest").mockImplementation(async (metodo: string, caminho: string) => {
    chamadas.push(`${metodo} ${caminho}`);
    const r = rotas[`${metodo} ${caminho}`] ?? { status: 404, body: {} };
    const status = r.status ?? 200;
    return { ok: status < 400, status, json: async () => r.body } as Response;
  });
}

const leitura = (extra: object = {}) => ({
  success: true,
  data: {
    estado: "ativo",
    papel: "visitante",
    pedido: { titulo: "Troca do piso da sala", descricao: "Piso de 20 m2. Me liga no [telefone].", pontos: ["Piso vinílico"], local: "São Paulo - SP", bairro: "Bela Vista", servico: "Piso e revestimento", urgente: false, fotos: 3, publicado_em: new Date().toISOString() },
    ...extra,
  },
});

const uaAntes = navigator.userAgent;
const usarUa = (ua: string) => Object.defineProperty(window.navigator, "userAgent", { value: ua, configurable: true });

beforeEach(() => {
  vi.restoreAllMocks();
  mockUser = null;
  chamadas.length = 0;
  rotas = { "GET /demands/convite-link/tok": { body: leitura() } };
  usarUa("Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile");
  api();
});
afterAll(() => usarUa(uaAntes));

describe("antes de aceitar", () => {
  it("mostra o resumo sem nome do cliente, a cidade, a contagem de fotos e um botão só", async () => {
    render(<PedidoConvitePublic />);
    // visual de 19/12/2026: o título da página fica fora do ticket; o ticket traz serviço, título e bairro
    expect(await screen.findByRole("heading", { level: 1, name: "Um cliente mandou um pedido para você" })).toBeInTheDocument();
    expect(screen.getByTestId("pedido-convite-hero")).toHaveTextContent("Troca do piso da sala");
    expect(screen.getByTestId("pedido-convite-hero")).toHaveTextContent("Piso e revestimento");
    expect(screen.getByTestId("pedido-convite-hero")).toHaveTextContent("Bela Vista");
    expect(screen.getByText(/São Paulo - SP/)).toBeInTheDocument();
    // fotos antes do aceite (19/12/2026): só pelo código do link, nunca o caminho do arquivo
    expect(screen.getByTestId("ver-fotos")).toHaveTextContent("Ver as 3 fotos");
    fireEvent.click(screen.getByTestId("ver-fotos"));
    expect(screen.getByTestId("visor-de-fotos")).toBeInTheDocument();
    expect(screen.getByTestId("aceitar-pedido")).toHaveTextContent("Aceitar o pedido");
    expect(screen.getByText("Aceitar não obriga você a mandar proposta.")).toBeInTheDocument();
    expect(screen.queryByText(/recusar/i)).toBeNull();
    const fotos = screen.queryAllByRole("img", { hidden: true }).map((i) => String(i.getAttribute("src"))).filter((src) => !src.includes("icone"));
    expect(fotos.length).toBeGreaterThan(0);
    for (const src of fotos) expect(src).toMatch(/\/demands\/convite-link\/tok\/fotos\/\d$/);
  });

  it("sem conta: o toque abre a folha da conta de profissional, sem CPF", async () => {
    render(<PedidoConvitePublic />);
    fireEvent.click(await screen.findByTestId("aceitar-pedido"));
    expect(await screen.findByRole("dialog", { name: "Para aceitar, entre na ArqDoor" })).toBeInTheDocument();
    fireEvent.click(screen.getByText("Criar uma conta nova"));
    expect(screen.queryByLabelText(/CPF/)).toBeNull();
    expect(screen.getByLabelText("Celular / WhatsApp")).toBeInTheDocument();
    expect(chamadas.some((c) => c.includes("/aceitar"))).toBe(false);
  });

  it("no Android, 'Abrir no app' leva ao app pelo intent", async () => {
    render(<PedidoConvitePublic />);
    const link = await screen.findByTestId("abrir-no-app");
    expect(link.getAttribute("href")).toContain("intent://pedido-convite/tok");
  });
});

describe("aceitar", () => {
  it("logado como profissional: aceita e cai na tela obrigatória de baixar o app", async () => {
    mockUser = { id: 9, type: "prestador", name: "Carlos" };
    rotas["GET /demands/convite-link/tok"] = { body: leitura({ papel: "profissional" }) };
    rotas["POST /demands/convite-link/tok/aceitar"] = { body: { success: true, data: { conversation_id: 55, ja_aceito: false, cliente_primeiro_nome: "Ana" } } };
    render(<PedidoConvitePublic />);
    fireEvent.click(await screen.findByTestId("aceitar-pedido"));
    expect(await screen.findByText("Pronto, você aceitou o pedido de Ana")).toBeInTheDocument();
    expect(screen.getByText(/já está na sua conta. Baixe o app e entre com a sua conta/)).toBeInTheDocument();
    expect(screen.getByTestId("baixar-o-app").getAttribute("href")).toContain("play.google.com");
    // sem saída para seguir no site
    expect(screen.queryByText(/continuar no site/i)).toBeNull();
  });

  it("conta de cliente: avisa e oferece sair, sem o botão de aceitar", async () => {
    mockUser = { id: 3, type: "contratante", name: "Bia" };
    rotas["GET /demands/convite-link/tok"] = { body: leitura({ papel: "cliente" }) };
    render(<PedidoConvitePublic />);
    expect(await screen.findByText("Esta conta é de cliente")).toBeInTheDocument();
    expect(screen.queryByTestId("aceitar-pedido")).toBeNull();
    fireEvent.click(screen.getByTestId("sair-conta-cliente"));
    expect(mockLogout).toHaveBeenCalled();
  });

  it("quem já aceitou vê 'Você já aceitou este pedido' com o nome", async () => {
    rotas["GET /demands/convite-link/tok"] = { body: leitura({ papel: "ja_aceitou", cliente_primeiro_nome: "Ana" }) };
    render(<PedidoConvitePublic />);
    expect(await screen.findByText("Você já aceitou este pedido")).toBeInTheDocument();
    expect(screen.getByText("A conversa com Ana está no app ArqDoor.")).toBeInTheDocument();
  });
});

describe("exceções", () => {
  it.each([
    ["vencido", "Este link venceu"],
    ["fechado", "Este pedido foi fechado"],
    ["cheio", "Este pedido já tem profissionais suficientes"],
  ])("estado %s", async (estado, titulo) => {
    rotas["GET /demands/convite-link/tok"] = { body: leitura({ estado }) };
    render(<PedidoConvitePublic />);
    expect(await screen.findByText(titulo)).toBeInTheDocument();
    expect(screen.queryByTestId("aceitar-pedido")).toBeNull();
  });

  it("código inexistente", async () => {
    rotas["GET /demands/convite-link/tok"] = { status: 404, body: {} };
    render(<PedidoConvitePublic />);
    expect(await screen.findByText("Pedido não encontrado")).toBeInTheDocument();
  });

  it("o dono vê como o profissional vê, sem o botão", async () => {
    rotas["GET /demands/convite-link/tok"] = { body: leitura({ papel: "dono" }) };
    render(<PedidoConvitePublic />);
    expect(await screen.findByText("Este é o seu pedido")).toBeInTheDocument();
    expect(screen.queryByTestId("aceitar-pedido")).toBeNull();
  });
});

describe("iPhone (opção b até a decisão do Rafael)", () => {
  it("mostra o resumo e não deixa aceitar", async () => {
    expect(IPHONE_PODE_ACEITAR).toBe(false);
    usarUa("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1");
    render(<PedidoConvitePublic />);
    expect(await screen.findByTestId("pedido-convite-iphone")).toHaveTextContent("No iPhone, o app chega em breve.");
    expect(screen.queryByTestId("aceitar-pedido")).toBeNull();
    await waitFor(() => expect(screen.getByText("Troca do piso da sala")).toBeInTheDocument());
  });

  it("detecta iPhone e iPad", () => {
    expect(ehIphone("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(true);
    expect(ehIphone("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(ehIphone("Mozilla/5.0 (Linux; Android 14)")).toBe(false);
  });
});

describe("apoio", () => {
  it("linkDoApp genérico e o do convite continuam iguais", () => {
    expect(linkDoApp("pedido-convite/abc", "staging.arqdoor.com", "https://x")).toContain("scheme=arqdoormobile-staging;package=com.arqdoor.app.staging");
    expect(linkDoAppParaConvite("abc", "arqdoor.com", "https://x")).toBe(linkDoApp("convite/abc", "arqdoor.com", "https://x"));
  });
  it("dias desde a publicação", () => {
    expect(diasDesde(new Date(Date.now() - 3 * 86_400_000).toISOString())).toBe(3);
    expect(diasDesde(null)).toBeNull();
  });
});
