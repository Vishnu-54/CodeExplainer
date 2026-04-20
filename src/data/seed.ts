import type { StoredDatabase } from "@/types";

const authService = `import jwt from "jsonwebtoken";
import { userRepository } from "./userRepository";

export async function loginUser(email: string, password: string) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new Error("User not found");
  }

  if (user.password !== password) {
    throw new Error("Invalid password");
  }

  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET || "dev-secret");
}
`;

const paymentController = `@RestController
@RequestMapping("/payments")
public class PaymentController {
    private final PaymentService paymentService;

    @PostMapping("/charge")
    public ResponseEntity<String> charge(@RequestBody PaymentRequest request) {
        String status = paymentService.charge(request.getUserId(), request.getAmount(), request.getCardToken());
        return ResponseEntity.ok(status);
    }
}
`;

const inventoryService = `def reserve_inventory(item_id: str, quantity: int, db):
    item = db.get_item(item_id)
    if item["stock"] < quantity:
        raise ValueError("insufficient stock")
    item["stock"] = item["stock"] - quantity
    db.save(item)
    return item
`;

const sqlFlow = `SELECT id, email, role
FROM users
WHERE email = :email
AND deleted_at IS NULL;`;

export const seededDatabase: StoredDatabase = {
  files: [
    {
      id: "file_auth",
      name: "authService.ts",
      path: "src/services/authService.ts",
      language: "typescript",
      size: authService.length,
      content: authService,
      summary: "Handles login validation and JWT issuance for the authentication flow.",
      uploadedAt: new Date().toISOString(),
      tags: ["auth", "jwt", "backend"],
    },
    {
      id: "file_payment",
      name: "PaymentController.java",
      path: "backend/api/PaymentController.java",
      language: "java",
      size: paymentController.length,
      content: paymentController,
      summary: "Exposes a payment charge endpoint and forwards the request to the service layer.",
      uploadedAt: new Date().toISOString(),
      tags: ["payments", "api", "java"],
    },
    {
      id: "file_inventory",
      name: "inventory_service.py",
      path: "services/inventory_service.py",
      language: "python",
      size: inventoryService.length,
      content: inventoryService,
      summary: "Reserves inventory by mutating stock values after a basic availability check.",
      uploadedAt: new Date().toISOString(),
      tags: ["inventory", "python", "backend"],
    },
    {
      id: "file_query",
      name: "user_lookup.sql",
      path: "db/user_lookup.sql",
      language: "sql",
      size: sqlFlow.length,
      content: sqlFlow,
      summary: "Queries active user identities by email for downstream auth and account lookups.",
      uploadedAt: new Date().toISOString(),
      tags: ["sql", "users", "query"],
    },
  ],
  history: [
    {
      id: "hist_1",
      action: "upload",
      fileName: "Starter repository",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      summary: "Seeded 4 repository files for analysis.",
      detail: "Repository indexed with TypeScript, Java, Python, and SQL assets.",
    },
    {
      id: "hist_2",
      action: "bug-scan",
      fileName: "authService.ts",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      summary: "Detected password comparison and secret handling risks.",
      detail: "Recommended hashing and stronger environment validation.",
    },
    {
      id: "hist_3",
      action: "chat",
      fileName: "Repository",
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      summary: "Answered repository architecture summary question.",
      detail: "Explained auth, payment, inventory, and SQL lookup boundaries.",
    },
  ],
  chat: [
    {
      id: "chat_1",
      role: "assistant",
      content:
        "DevPilot indexed the starter repository. Ask about auth, payments, inventory, or API flow and I’ll retrieve the most relevant files.",
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      citations: ["src/services/authService.ts", "backend/api/PaymentController.java"],
    },
  ],
  docs: null,
  settings: {
    aiProvider: "heuristic-local",
    preferredModel: "devpilot-rag-lite",
    darkMode: true,
    autoChunk: true,
    bugSensitivity: "balanced",
  },
};
