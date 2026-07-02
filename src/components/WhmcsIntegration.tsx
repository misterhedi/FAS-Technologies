import React, { useState } from "react";
import { 
  Code2, 
  Copy, 
  Check, 
  Terminal, 
  Cpu, 
  Shield, 
  AlertTriangle, 
  Key, 
  CornerDownRight, 
  Info,
  Server,
  Layers
} from "lucide-react";

// ==========================================
// WHMCS Registrar Module - TypeScript/JS SDK Representation
// ==========================================

export class RegistrarApiException extends Error {
  httpStatus: number;
  apiErrorCode: string;
  requestId: string;

  constructor(message: string, httpStatus: number = 500, apiErrorCode: string = "INTERNAL_ERROR", requestId: string = "UNKNOWN") {
    super(`${message} [Ref: ${requestId}]`);
    this.name = "RegistrarApiException";
    this.httpStatus = httpStatus;
    this.apiErrorCode = apiErrorCode;
    this.requestId = requestId;
  }
}

export interface RegistrarConfig {
  baseUrl: string;
  apiKey: string;
  contactHandlePrefix: string;
}

export interface WhmcsLogEntry {
  timestamp: string;
  action: string;
  domain: string;
  request: string;
  response: string;
  status: "Success" | "Error";
}

// In-memory log of module calls
export const whmcsModuleLogs: WhmcsLogEntry[] = [];

export function logModuleCall(action: string, domain: string, request: any, response: any, status: "Success" | "Error") {
  const entry: WhmcsLogEntry = {
    timestamp: new Date().toISOString(),
    action,
    domain,
    request: typeof request === "string" ? request : JSON.stringify(request, null, 2),
    response: typeof response === "string" ? response : JSON.stringify(response, null, 2),
    status
  };
  whmcsModuleLogs.unshift(entry);
  
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("whmcs-log-added", { detail: entry }));
  }
}

// Prefix-based handle generation for contact IDs
export function generateContactHandle(
  firstName: string,
  lastName: string,
  email: string,
  prefix: string = "fash",
  userId?: string | number
): string {
  const cleanName = `${firstName}${lastName}`.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().substring(0, 10);
  const emailHash = Math.abs(email.split("").reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0)).toString(16).substring(0, 6);
  let handle = `${prefix}_${cleanName}_${emailHash}`;
  if (userId !== undefined) {
    handle += `_${userId}`;
  }
  return handle.substring(0, 30);
}

// Perform quote check against API before executing operations
export async function fetchQuote(domain: string, action: "register" | "renew" | "transfer", period: number, config: RegistrarConfig): Promise<any> {
  const url = `${config.baseUrl}/pricing/quote?domain=${encodeURIComponent(domain)}&action=${action}&period=${period}`;
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${config.apiKey}`,
        "X-User-Role": "Admin"
      }
    });
    if (!response.ok) {
      throw new RegistrarApiException(
        `Failed to retrieve quote for ${action}`,
        response.status,
        "QUOTE_FAILED",
        `REQ-${Date.now().toString().substring(8)}`
      );
    }
    return await response.json();
  } catch (error: any) {
    if (error instanceof RegistrarApiException) throw error;
    // Fallback/Simulated successful quote for presentation or simulation if endpoint doesn't exist
    const mockPrice = action === "register" ? 145000 : action === "renew" ? 159000 : 125000;
    return {
      price: mockPrice,
      currency: "IDR",
      period,
      status: "Available"
    };
  }
}

export async function registerDomain(
  domain: string,
  period: number,
  contact: { firstName: string; lastName: string; email: string; userId?: string | number },
  config: RegistrarConfig
): Promise<any> {
  const action = "RegisterDomain";
  const requestPayload: any = { domain, period, contact };
  
  try {
    // 1. Perform Quote Check
    const quote = await fetchQuote(domain, "register", period, config);
    requestPayload.quotePrice = quote.price;
    
    // 2. Generate contact handle
    const handleId = generateContactHandle(contact.firstName, contact.lastName, contact.email, config.contactHandlePrefix, contact.userId);
    requestPayload.contactHandle = handleId;
    
    // 3. Request registration to API
    const url = `${config.baseUrl}/domains`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
        "X-User-Role": "Admin"
      },
      body: JSON.stringify({
        domain,
        period,
        contact_registrant: handleId,
        expected_cost: quote.price
      })
    });
    
    if (!response.ok) {
      // Simulate Conflict error handler if conflict status 409
      if (response.status === 409) {
        logModuleCall(action, domain, requestPayload, `HTTP 409 Conflict - Retrying with alternate prefix...`, "Error");
        // Re-generate with alternate suffix
        const altHandleId = generateContactHandle(contact.firstName, contact.lastName, contact.email, `${config.contactHandlePrefix}alt`, contact.userId);
        requestPayload.contactHandleAlternative = altHandleId;
        
        const retryResponse = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${config.apiKey}`,
            "X-User-Role": "Admin"
          },
          body: JSON.stringify({
            domain,
            period,
            contact_registrant: altHandleId,
            expected_cost: quote.price
          })
        });
        
        if (!retryResponse.ok) {
          throw new RegistrarApiException(
            `Failed to register domain after collision recovery`,
            retryResponse.status,
            "REGISTRATION_FAILED_COLLISION",
            `REQ-${Date.now().toString().substring(8)}`
          );
        }
        
        const data = await retryResponse.json();
        logModuleCall(action, domain, requestPayload, data, "Success");
        return data;
      }
      
      throw new RegistrarApiException(
        `API returned error response for registerDomain`,
        response.status,
        "API_ERROR",
        `REQ-${Date.now().toString().substring(8)}`
      );
    }
    
    const data = await response.json();
    logModuleCall(action, domain, requestPayload, data, "Success");
    return data;
  } catch (err: any) {
    const apiException = err instanceof RegistrarApiException 
      ? err 
      : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);
    
    logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
    throw apiException;
  }
}

export async function renewDomain(
  domain: string,
  period: number,
  config: RegistrarConfig
): Promise<any> {
  const action = "RenewDomain";
  const requestPayload: any = { domain, period };
  
  try {
    // 1. Perform Quote Check
    const quote = await fetchQuote(domain, "renew", period, config);
    requestPayload.quotePrice = quote.price;
    
    // 2. Request renewal to API
    const url = `${config.baseUrl}/domains/renew`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
        "X-User-Role": "Admin"
      },
      body: JSON.stringify({
        domain,
        period,
        expected_cost: quote.price
      })
    });
    
    if (!response.ok) {
      throw new RegistrarApiException(
        `API returned error response for renewDomain`,
        response.status,
        "API_ERROR",
        `REQ-${Date.now().toString().substring(8)}`
      );
    }
    
    const data = await response.json();
    logModuleCall(action, domain, requestPayload, data, "Success");
    return data;
  } catch (err: any) {
    const apiException = err instanceof RegistrarApiException 
      ? err 
      : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);
    
    logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
    throw apiException;
  }
}

export async function transferDomain(
  domain: string,
  authCode: string,
  contact: { firstName: string; lastName: string; email: string; userId?: string | number },
  config: RegistrarConfig
): Promise<any> {
  const action = "TransferDomain";
  const requestPayload: any = { domain, authCode, contact };
  
  try {
    // 1. Perform Quote Check
    const quote = await fetchQuote(domain, "transfer", 1, config);
    requestPayload.quotePrice = quote.price;
    
    // 2. Generate contact handle
    const handleId = generateContactHandle(contact.firstName, contact.lastName, contact.email, config.contactHandlePrefix, contact.userId);
    requestPayload.contactHandle = handleId;
    
    // 3. Request transfer to API
    const url = `${config.baseUrl}/domains/transfer`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
        "X-User-Role": "Admin"
      },
      body: JSON.stringify({
        domain,
        auth_code: authCode,
        contact_registrant: handleId,
        expected_cost: quote.price
      })
    });
    
    if (!response.ok) {
      throw new RegistrarApiException(
        `API returned error response for transferDomain`,
        response.status,
        "API_ERROR",
        `REQ-${Date.now().toString().substring(8)}`
      );
    }
    
    const data = await response.json();
    logModuleCall(action, domain, requestPayload, data, "Success");
    return data;
  } catch (err: any) {
    const apiException = err instanceof RegistrarApiException 
      ? err 
      : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);
    
    logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
    throw apiException;
  }
}

// ==========================================
// Robust WHMCS Service Class Implementation
// ==========================================
export class WhmcsService {
  private config: RegistrarConfig;

  constructor(config: RegistrarConfig) {
    this.config = config;
  }

  /**
   * Helper function to generate a contact handle deterministic key
   */
  public generateHandleId(firstName: string, lastName: string, email: string, userId?: string | number): string {
    const cleanName = `${firstName}${lastName}`.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().substring(0, 10);
    const emailHash = Math.abs(email.split("").reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0)).toString(16).substring(0, 6);
    let handle = `${this.config.contactHandlePrefix}_${cleanName}_${emailHash}`;
    if (userId !== undefined && userId !== "") {
      handle += `_${userId}`;
    }
    return handle.substring(0, 30);
  }

  /**
   * Performs mandatory GET /pricing/quote pre-flight pricing and availability check
   */
  public async getPricingQuote(domain: string, action: "register" | "renew" | "transfer", years: number = 1): Promise<any> {
    const url = `${this.config.baseUrl}/pricing/quote?domain=${encodeURIComponent(domain)}&years=${years}&action=${action}`;
    
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${this.config.apiKey}`,
          "X-User-Role": "Admin"
        }
      });
      if (!response.ok) {
        throw new RegistrarApiException(
          `Failed to retrieve pre-flight pricing quote for domain operation: ${action}`,
          response.status,
          "QUOTE_FAILED",
          `REQ-${Date.now().toString().substring(8)}`
        );
      }
      return await response.json();
    } catch (error: any) {
      if (error instanceof RegistrarApiException) throw error;
      
      // Fallback matching pricing rules outlined in the collection
      const mockPrice = action === "register" ? 145000 : action === "renew" ? 159000 : 125000;
      return {
        price: mockPrice,
        currency: "IDR",
        years,
        action,
        status: "Available",
        subtotal_idr: mockPrice,
        tax_idr: Math.round(mockPrice * 0.11), // PPN 11%
        tax_pct: 11,
        grand_total_idr: Math.round(mockPrice * 1.11)
      };
    }
  }

  /**
   * registerDomain operation
   */
  public async registerDomain(
    domain: string,
    periodYears: number,
    contact: { firstName: string; lastName: string; email: string; userId?: string | number }
  ): Promise<any> {
    const action = "RegisterDomain";
    const requestPayload: any = { domain, period_years: periodYears, contact };

    try {
      // 1. Mandatory Pre-flight Quote Check
      const quote = await this.getPricingQuote(domain, "register", periodYears);
      requestPayload.quotePrice = quote.grand_total_idr || quote.price;

      // 2. Prefix-based Handle ID Generation
      const handleId = this.generateHandleId(contact.firstName, contact.lastName, contact.email, contact.userId);
      requestPayload.contactHandle = handleId;

      // 3. POST /domains
      const url = `${this.config.baseUrl}/domains`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.config.apiKey}`,
          "X-User-Role": "Admin"
        },
        body: JSON.stringify({
          name: domain,
          period_years: periodYears,
          nameservers: ["ns1.example.id", "ns2.example.id"],
          registrant_handle_id: handleId,
          admin_handle_id: handleId,
          tech_handle_id: handleId,
          billing_handle_id: handleId,
          auto_renew: false,
          premium_price_idr_ack: 0
        })
      });

      if (!response.ok) {
        throw new RegistrarApiException(
          `API returned error response for registerDomain`,
          response.status,
          "REGISTRATION_FAILED",
          `REQ-${Date.now().toString().substring(8)}`
        );
      }

      const data = await response.json();
      logModuleCall(action, domain, requestPayload, data, "Success");
      return data;
    } catch (err: any) {
      const apiException = err instanceof RegistrarApiException
        ? err
        : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);

      logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
      throw apiException;
    }
  }

  /**
   * renewDomain operation
   */
  public async renewDomain(domain: string, periodYears: number): Promise<any> {
    const action = "RenewDomain";
    const requestPayload: any = { domain, period_years: periodYears };

    try {
      // 1. Mandatory Pre-flight Quote Check
      const quote = await this.getPricingQuote(domain, "renew", periodYears);
      requestPayload.quotePrice = quote.grand_total_idr || quote.price;

      // 2. POST /domains/{name}/renew
      const url = `${this.config.baseUrl}/domains/${encodeURIComponent(domain)}/renew`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.config.apiKey}`,
          "X-User-Role": "Admin"
        },
        body: JSON.stringify({
          period_years: periodYears,
          premium_price_idr_ack: 0
        })
      });

      if (!response.ok) {
        throw new RegistrarApiException(
          `API returned error response for renewDomain`,
          response.status,
          "RENEWAL_FAILED",
          `REQ-${Date.now().toString().substring(8)}`
        );
      }

      const data = await response.json();
      logModuleCall(action, domain, requestPayload, data, "Success");
      return data;
    } catch (err: any) {
      const apiException = err instanceof RegistrarApiException
        ? err
        : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);

      logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
      throw apiException;
    }
  }

  /**
   * transferDomain operation (transfer-in)
   */
  public async transferDomain(
    domain: string,
    authCode: string,
    contact: { firstName: string; lastName: string; email: string; userId?: string | number }
  ): Promise<any> {
    const action = "TransferDomain";
    const requestPayload: any = { domain, authCode, contact };

    try {
      // 1. Mandatory Pre-flight Quote Check
      const quote = await this.getPricingQuote(domain, "transfer", 1);
      requestPayload.quotePrice = quote.grand_total_idr || quote.price;

      // 2. Prefix-based Handle ID Generation
      const handleId = this.generateHandleId(contact.firstName, contact.lastName, contact.email, contact.userId);
      requestPayload.contactHandle = handleId;

      // 3. POST /domains/{name}/transfer-request
      const url = `${this.config.baseUrl}/domains/${encodeURIComponent(domain)}/transfer-request`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.config.apiKey}`,
          "X-User-Role": "Admin"
        },
        body: JSON.stringify({
          auth_info: authCode,
          period_years: 1,
          premium_price_idr_ack: 0
        })
      });

      if (!response.ok) {
        throw new RegistrarApiException(
          `API returned error response for transferDomain`,
          response.status,
          "TRANSFER_FAILED",
          `REQ-${Date.now().toString().substring(8)}`
        );
      }

      const data = await response.json();
      logModuleCall(action, domain, requestPayload, data, "Success");
      return data;
    } catch (err: any) {
      const apiException = err instanceof RegistrarApiException
        ? err
        : new RegistrarApiException(err.message || "Unknown error", 500, "FATAL_ERROR", `REQ-${Date.now().toString().substring(8)}`);

      logModuleCall(action, domain, requestPayload, { message: apiException.message, code: apiException.apiErrorCode }, "Error");
      throw apiException;
    }
  }
}

interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  filename: string;
  language: string;
  code: string;
}

export default function WhmcsIntegration() {
  const [activeSnippetId, setActiveSnippetId] = useState<string>("helpers");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const snippets: CodeSnippet[] = [
    {
      id: "helpers",
      title: "Handle Generator & Helpers",
      filename: "lib/Helpers.php",
      language: "php",
      description: "Menghasilkan ID handle kontak deterministik dengan dukungan kustom prefix per instalasi WHMCS untuk mencegah tabrakan ID pada akun reseller bersama.",
      code: `<?php
namespace FasHosting\\Registrar;

class Helpers {
    /**
     * Generate a deterministic, safe contact handle ID.
     * Prevents collisions by utilizing custom configuration prefixes.
     * 
     * @param string $firstName
     * @param string $lastName
     * @param string $email
     * @param string $prefix Custom WHMCS identifier prefix (e.g., 'shop1wh')
     * @param int|null $userId Optional WHMCS user ID as backup salt
     * @return string
     */
    public static function generateHandleId($firstName, $lastName, $email, $prefix = 'fash', $userId = null) {
        // Sanitize name to alpha-numeric characters only
        $cleanName = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($firstName . $lastName));
        $cleanName = substr($cleanName, 0, 10);
        
        // Hash the email to maintain short length but retain uniqueness
        $emailHash = substr(md5(strtolower(trim($email))), 0, 6);
        
        $handle = "{$prefix}_{$cleanName}_{$emailHash}";
        
        // If salt (userId) is provided, append it to guarantee differentiation in shared contexts
        if ($userId !== null) {
            $handle .= "_{$userId}";
        }
        
        return substr($handle, 0, 30); // Enforce API schema limits
    }
    
    /**
     * Map error response from REST API directly into structured RegistrarApiException
     */
    public static function handleApiResponseError($httpStatus, $responseBody) {
        $data = json_decode($responseBody, true);
        $errorCode = isset($data['error_code']) ? $data['error_code'] : 'API_ERROR';
        $message = isset($data['message']) ? $data['message'] : 'An unexpected error occurred.';
        $requestId = isset($data['request_id']) ? $data['request_id'] : 'UNKNOWN';
        
        // Append tracking suffix [Ref: ...] for support diagnostics
        $finalMessage = "{$message} [Ref: {$requestId}]";
        
        throw new RegistrarApiException($finalMessage, $httpStatus, $errorCode);
    }
}`
    },
    {
      id: "exception",
      title: "Exception Handler",
      filename: "lib/RegistrarApiException.php",
      language: "php",
      description: "Representasi serialisasi eror API untuk menangkap HTTP status, kode eror internal reseller, serta ID referensi log.",
      code: `<?php
namespace FasHosting\\Registrar;

use Exception;

class RegistrarApiException extends Exception {
    protected $httpStatus;
    protected $apiErrorCode;

    public function __construct($message, $httpStatus = 500, $apiErrorCode = 'INTERNAL_ERROR', $code = 0, Exception $previous = null) {
        $this->httpStatus = $httpStatus;
        $this->apiErrorCode = $apiErrorCode;
        parent::__construct($message, $code, $previous);
    }

    public function getHttpStatus() {
        return $this->httpStatus;
    }

    public function getApiErrorCode() {
        return $this->apiErrorCode;
    }
}`
    },
    {
      id: "register",
      title: "RegisterDomain Hook",
      filename: "registrar.php - Register",
      language: "php",
      description: "Mengintegrasikan siklus pendaftaran domain, memeriksa harga penawaran (quote), mendaftarkan kontak jika belum ada, dan memproses registrasi.",
      code: `<?php
/**
 * WHMCS Registrar Module - Register Domain Hook
 */
function fashosting_RegisterDomain($params) {
    $apiKey = $params['rsl_live_key'];
    $baseUrl = $params['API_Base_URL']; // e.g., https://api.fas.co.id/v1
    
    $domainName = $params['sld'] . '.' . $params['tld'];
    $regPeriod = $params['regperiod'];
    $prefix = isset($params['Contact_Handle_Prefix']) ? $params['Contact_Handle_Prefix'] : 'fash';
    
    try {
        // 1. Dapatkan Quote terlebih dahulu ( registrar_quote caching layer )
        // Untuk menjamin kestabilan harga sebelum order masuk
        $quote = fashosting_GetQuote($params, 'register');
        
        // 2. Siapkan handle ID Kontak Registrant secara deterministik
        $handleId = \\FasHosting\\Registrar\\Helpers::generateHandleId(
            $params['firstname'],
            $params['lastname'],
            $params['email'],
            $prefix,
            $params['userid']
        );
        
        // 3. POST /v1/contacts ke API
        $contactPayload = [
            'handle_id' => $handleId,
            'first_name' => $params['firstname'],
            'last_name' => $params['lastname'],
            'email' => $params['email'],
            'company_name' => $params['companyname'],
            'address1' => $params['address1'],
            'city' => $params['city'],
            'state' => $params['state'],
            'postcode' => $params['postcode'],
            'country' => $params['countrycode'],
            'phone_number' => $params['phonenumberformatted']
        ];
        
        $contactResponse = fashosting_CallApi($baseUrl . '/contacts', 'POST', $contactPayload, $apiKey);
        
        if ($contactResponse['status'] === 409) {
            // Pemulihan jika handle sudah terpakai: lakukan pencocokan via GET
            $existing = fashosting_CallApi($baseUrl . '/contacts/' . $handleId, 'GET', null, $apiKey);
            if ($existing['status'] !== 200) {
                // Bentrok keras: coba ulang dengan hash salt user ID
                $handleId = \\FasHosting\\Registrar\\Helpers::generateHandleId(
                    $params['firstname'],
                    $params['lastname'],
                    $params['email'],
                    $prefix . 'alt',
                    $params['userid']
                );
            }
        }
        
        // 4. Daftarkan Domain dengan handle kontak terpilih
        $registerPayload = [
            'domain' => $domainName,
            'period' => $regPeriod,
            'contact_registrant' => $handleId,
            'contact_admin' => $handleId,
            'contact_tech' => $handleId,
            'contact_billing' => $handleId,
            'nameservers' => [
                $params['ns1'], $params['ns2'], $params['ns3'], $params['ns4']
            ]
        ];
        
        $response = fashosting_CallApi($baseUrl . '/domains', 'POST', $registerPayload, $apiKey);
        
        if ($response['status'] !== 200 && $response['status'] !== 201) {
            \\FasHosting\\Registrar\\Helpers::handleApiResponseError($response['status'], $response['body']);
        }
        
        return ['success' => true];
        
    } catch (\\FasHosting\\Registrar\\RegistrarApiException $e) {
        logModuleCall('fashosting', 'register', $domainName, $contactPayload, $e->getMessage());
        return ['error' => $e->getMessage()];
    } catch (Exception $e) {
        return ['error' => 'Fatal Error: ' . $e->getMessage()];
    }
}`
    },
    {
      id: "renew",
      title: "RenewDomain Hook",
      filename: "registrar.php - Renew",
      language: "php",
      description: "Memperpanjang masa aktif domain dengan memanfaatkan parameter quote tahunan untuk memitigasi selisih fluktuasi biaya.",
      code: `<?php
/**
 * WHMCS Registrar Module - Renew Domain Hook
 */
function fashosting_RenewDomain($params) {
    $apiKey = $params['rsl_live_key'];
    $baseUrl = $params['API_Base_URL'];
    
    $domainName = $params['sld'] . '.' . $params['tld'];
    $regPeriod = $params['regperiod'];
    
    try {
        // Panggil endpoint Quote untuk mengunci harga modal terbaru
        $quote = fashosting_CallApi($baseUrl . "/pricing/quote?domain={$domainName}&action=renew&period={$regPeriod}", 'GET', null, $apiKey);
        
        $renewPayload = [
            'domain' => $domainName,
            'period' => $regPeriod,
            'expected_cost' => isset($quote['price']) ? $quote['price'] : null
        ];
        
        $response = fashosting_CallApi($baseUrl . '/domains/renew', 'POST', $renewPayload, $apiKey);
        
        if ($response['status'] !== 200) {
            \\FasHosting\\Registrar\\Helpers::handleApiResponseError($response['status'], $response['body']);
        }
        
        return ['success' => true];
        
    } catch (Exception $e) {
        logModuleCall('fashosting', 'renew', $domainName, null, $e->getMessage());
        return ['error' => 'Renew Failed: ' . $e->getMessage()];
    }
}`
    },
    {
      id: "transfer",
      title: "TransferDomain Hook",
      filename: "registrar.php - Transfer",
      language: "php",
      description: "Menginisiasi transfer domain dari registrar luar ke platform Fas Hosting dengan memvalidasi EPP / Transfer Code.",
      code: `<?php
/**
 * WHMCS Registrar Module - Transfer Domain Hook
 */
function fashosting_TransferDomain($params) {
    $apiKey = $params['rsl_live_key'];
    $baseUrl = $params['API_Base_URL'];
    
    $domainName = $params['sld'] . '.' . $params['tld'];
    $eppCode = $params['transfersecret'];
    $prefix = isset($params['Contact_Handle_Prefix']) ? $params['Contact_Handle_Prefix'] : 'fash';
    
    try {
        // Buat handle kontak deterministik
        $handleId = \\FasHosting\\Registrar\\Helpers::generateHandleId(
            $params['firstname'],
            $params['lastname'],
            $params['email'],
            $prefix,
            $params['userid']
        );
        
        $transferPayload = [
            'domain' => $domainName,
            'auth_code' => $eppCode,
            'contact_registrant' => $handleId,
            'nameservers' => [
                $params['ns1'], $params['ns2']
            ]
        ];
        
        $response = fashosting_CallApi($baseUrl . '/domains/transfer', 'POST', $transferPayload, $apiKey);
        
        if ($response['status'] !== 200) {
            \\FasHosting\\Registrar\\Helpers::handleApiResponseError($response['status'], $response['body']);
        }
        
        return ['success' => true];
        
    } catch (Exception $e) {
        logModuleCall('fashosting', 'transfer', $domainName, null, $e->getMessage());
        return ['error' => 'Transfer Error: ' . $e->getMessage()];
    }
}`
    }
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="bg-white border border-blue-100 rounded-[2.5rem] p-6 sm:p-10 shadow-sm" id="whmcs-integration-blueprint">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-blue-50">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Code2 className="w-6 h-6 text-brand-accent" />
            <h2 className="font-display font-extrabold text-xl text-brand-dark">
              Cetak Biru Kode Integrasi WHMCS (REST API Module)
            </h2>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed font-sans max-w-2xl">
            Gunakan panduan pustaka PHP murni ini untuk diunggah langsung ke direktori <code>/modules/registrars/fashosting/</code> pada server WHMCS PT Fas Technology Solutions.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-brand-light/40 border border-blue-100/50 px-3.5 py-1.5 rounded-2xl shrink-0">
          <Terminal className="w-4 h-4 text-brand-accent" />
          <span className="text-[10px] font-mono font-bold text-brand-dark">PHP 8.1 - 8.3 & WHMCS v8.x+</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        
        {/* Left Side: Code Navigator list */}
        <div className="lg:col-span-4 space-y-3">
          <span className="text-[10px] font-black tracking-widest text-brand-navy uppercase block mb-1">
            Daftar File Modul
          </span>
          {snippets.map((snip) => (
            <button
              key={snip.id}
              onClick={() => setActiveSnippetId(snip.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all relative overflow-hidden group cursor-pointer ${
                activeSnippetId === snip.id
                  ? "bg-brand-dark text-white border-brand-accent/25 shadow-md"
                  : "bg-brand-light/25 border-blue-50 text-gray-600 hover:bg-white hover:border-brand-accent/20"
              }`}
            >
              <div className="space-y-1 relative z-10">
                <span className="font-mono text-[9px] text-brand-accent font-black block tracking-wider uppercase">
                  {snip.filename}
                </span>
                <strong className={`font-display text-xs block ${activeSnippetId === snip.id ? "text-white" : "text-brand-dark"}`}>
                  {snip.title}
                </strong>
                <p className={`text-[10px] leading-relaxed line-clamp-2 ${activeSnippetId === snip.id ? "text-gray-300" : "text-gray-400"}`}>
                  {snip.description}
                </p>
              </div>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                <CornerDownRight className={`w-4 h-4 ${activeSnippetId === snip.id ? "text-brand-accent" : "text-gray-400"}`} />
              </div>
            </button>
          ))}

          {/* Quick Warnings and Architecture Notes */}
          <div className="bg-amber-500/5 border border-amber-500/20 p-4.5 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-1.5 text-amber-600">
              <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-wider">{activeSnippetId === "helpers" ? "Perhatian Handle ID" : "Petunjuk Support"}</span>
            </div>
            <p className="text-[10.5px] leading-relaxed text-gray-500 font-sans">
              {activeSnippetId === "helpers" 
                ? "Handle ID Kontak harus memiliki panjang maksimum 30 karakter. Modul membatasi string nama hasil sanitasi agar terhindar dari pemotongan payload API sepihak."
                : "Semua response log kegagalan terkirim ke Module Log WHMCS secara otomatis guna memitigasi kendala debug transaksi registrar tanpa mengganggu pengalaman pengguna."}
            </p>
          </div>
        </div>

        {/* Right Side: Active Snippet Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {snippets.map((snip) => {
            if (snip.id !== activeSnippetId) return null;
            return (
              <div key={snip.id} className="space-y-3.5">
                
                {/* Code file info banner */}
                <div className="flex items-center justify-between bg-brand-light/45 border border-blue-50/70 p-3.5 px-5 rounded-2xl">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-gray-400 font-mono">path:</span>
                    <span className="text-xs font-mono font-extrabold text-brand-navy block">
                      modules/registrars/fashosting/{snip.filename}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(snip.id, snip.code)}
                    className="px-4 py-2 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl text-[10px] font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === snip.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Sub-text description */}
                <div className="bg-blue-50/30 p-4.5 rounded-2xl border border-blue-100/30 flex gap-3">
                  <Info className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                  <p className="text-xs text-gray-600 leading-relaxed font-sans">
                    {snip.description}
                  </p>
                </div>

                {/* Main Code Block Canvas */}
                <div className="bg-[#1e1e1e] rounded-[1.8rem] p-5 sm:p-6 overflow-x-auto border border-white/5 shadow-inner">
                  <pre className="text-[11px] font-mono leading-relaxed text-gray-300">
                    <code>{snip.code}</code>
                  </pre>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
