package service

import (
	"log"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"github.com/olahol/melody"
)

// WebSocketService manages WebSocket connections and messaging
type WebSocketService struct {
	M        *melody.Melody
	mu       sync.RWMutex
	sessions map[string]interface{} // Store session data if needed
}

// NewWebSocketService creates and initializes a new WebSocket service
func NewWebSocketService() *WebSocketService {
	// Create melody instance
	m := melody.New()

	// Configure melody settings
	m.Upgrader.CheckOrigin = func(r *http.Request) bool {
		// Allow all origins (can be restricted per environment)
		return true
	}

	// Set max message size (100MB)
	m.Upgrader.ReadBufferSize = 1024
	m.Upgrader.WriteBufferSize = 1024

	// Initialize WebSocket service
	ws := &WebSocketService{
		M:        m,
		sessions: make(map[string]interface{}),
	}

	// m.HandleConnect(func(s *melody.Session) {
	// })

	// m.HandleDisconnect(func(s *melody.Session) {
	// 	// print client has been disconnected
	// 	fmt.Println("client has been disconnected")
	// })

	log.Println("✓ WebSocket service initialized")
	return ws
}

// RegisterRoutes registers WebSocket routes with the Gin router
func (ws *WebSocketService) RegisterRoutes(r *gin.Engine) {
	r.GET("/ws", func(c *gin.Context) {
		ws.M.HandleRequest(c.Writer, c.Request)
	})
	log.Println("✓ WebSocket routes registered at /ws")
}

// Start starts the WebSocket service listener
func (ws *WebSocketService) Start() {
	log.Println("✓ WebSocket service started")
}

// Stop gracefully stops the WebSocket service
func (ws *WebSocketService) Stop() {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	log.Println("? WebSocket service stopping...")
	ws.M.Close()
	log.Println("✓ WebSocket service stopped")
}

// Melody returns the underlying melody instance
func (ws *WebSocketService) Melody() *melody.Melody {
	return ws.M
}
