/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/qshield.json`.
 */
export type Qshield = {
  "address": "2QusvcEf1ij8kN1DZRMHmkRahSK1QaBjTLFtiJ5mXk3b",
  "metadata": {
    "name": "qshield",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "recordTransaction",
      "discriminator": [
        134,
        39,
        187,
        220,
        192,
        43,
        119,
        10
      ],
      "accounts": [
        {
          "name": "registry",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "registry.authority",
                "account": "signerRegistry"
              }
            ]
          }
        },
        {
          "name": "transactionRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  120
                ]
              },
              {
                "kind": "account",
                "path": "registry"
              },
              {
                "kind": "arg",
                "path": "transactionId"
              }
            ]
          }
        },
        {
          "name": "signer",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "transactionId",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "payloadHash",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        }
      ]
    },
    {
      "name": "registerSigner",
      "discriminator": [
        99,
        190,
        163,
        255,
        70,
        99,
        152,
        241
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "authority"
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "newSigner",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "revokeSigner",
      "discriminator": [
        177,
        3,
        124,
        193,
        8,
        158,
        33,
        214
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "authority"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "registry"
          ]
        }
      ],
      "args": []
    },
    {
      "name": "rotateSigner",
      "discriminator": [
        198,
        135,
        53,
        27,
        21,
        203,
        8,
        0
      ],
      "accounts": [
        {
          "name": "registry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              },
              {
                "kind": "account",
                "path": "authority"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "registry"
          ]
        }
      ],
      "args": [
        {
          "name": "newSigner",
          "type": "pubkey"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "signerRegistry",
      "discriminator": [
        37,
        94,
        245,
        241,
        133,
        24,
        160,
        60
      ]
    },
    {
      "name": "transactionRecord",
      "discriminator": [
        206,
        23,
        5,
        97,
        161,
        157,
        25,
        107
      ]
    }
  ],
  "events": [
    {
      "name": "signerRegistered",
      "discriminator": [
        55,
        173,
        163,
        120,
        70,
        8,
        211,
        47
      ]
    },
    {
      "name": "signerRevoked",
      "discriminator": [
        1,
        63,
        100,
        62,
        58,
        38,
        54,
        22
      ]
    },
    {
      "name": "signerRotated",
      "discriminator": [
        191,
        74,
        185,
        111,
        117,
        207,
        92,
        19
      ]
    },
    {
      "name": "transactionRecorded",
      "discriminator": [
        230,
        239,
        28,
        0,
        64,
        176,
        105,
        195
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "invalidSigner",
      "msg": "Signer public key cannot be zero."
    },
    {
      "code": 6001,
      "name": "alreadyInitialized",
      "msg": "Signer registry is already initialized."
    },
    {
      "code": 6002,
      "name": "noActiveSigner",
      "msg": "No active signer exists."
    },
    {
      "code": 6003,
      "name": "unauthorizedSigner",
      "msg": "The signer is not authorized."
    },
    {
      "code": 6004,
      "name": "signerAlreadyRevoked",
      "msg": "The signer is already revoked."
    },
    {
      "code": 6005,
      "name": "sameSigner",
      "msg": "New signer must differ from the current signer."
    },
    {
      "code": 6006,
      "name": "invalidTransactionId",
      "msg": "Transaction ID cannot be zero."
    },
    {
      "code": 6007,
      "name": "invalidPayloadHash",
      "msg": "Payload hash cannot be zero."
    },
    {
      "code": 6008,
      "name": "duplicateTransaction",
      "msg": "Transaction has already been recorded."
    }
  ],
  "types": [
    {
      "name": "signerRegistered",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "signer",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "signerRegistry",
      "docs": [
        "Stores the current signer associated with an identity."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "currentSigner",
            "type": "pubkey"
          },
          {
            "name": "rotationCount",
            "type": "u64"
          },
          {
            "name": "active",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "signerRevoked",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "signer",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "signerRotated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "oldSigner",
            "type": "pubkey"
          },
          {
            "name": "newSigner",
            "type": "pubkey"
          },
          {
            "name": "rotationCount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "transactionRecord",
      "docs": [
        "Stores an authorized transaction record."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "signer",
            "type": "pubkey"
          },
          {
            "name": "transactionId",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "payloadHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "recordedAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "transactionRecorded",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "signer",
            "type": "pubkey"
          },
          {
            "name": "transactionId",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "payloadHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    }
  ]
};
