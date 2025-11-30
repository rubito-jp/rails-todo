// app/javascript/controllers/modal_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["container", "content"]

  connect() {
    this.boundClose = this.closeOnClickOutside.bind(this)
  }

  disconnect() {
    document.removeEventListener("click", this.boundClose)
  }

  open(event) {
    event.preventDefault()
    const url = event.currentTarget.href
    
    fetch(url, {
      headers: {
        "Accept": "text/vnd.turbo-stream.html"
      }
    })
    .then(response => response.text())
    .then(html => {
      this.contentTarget.innerHTML = html
      this.containerTarget.classList.remove("hidden")
      document.body.style.overflow = "hidden"
      
      setTimeout(() => {
        document.addEventListener("click", this.boundClose)
      }, 100)
    })
  }

  close(event) {
    if (event) event.preventDefault()
    this.containerTarget.classList.add("hidden")
    document.body.style.overflow = "auto"
    this.contentTarget.innerHTML = ""
    document.removeEventListener("click", this.boundClose)
  }

  closeOnClickOutside(event) {
    if (event.target === this.containerTarget) {
      this.close()
    }
  }

  closeWithKeyboard(event) {
    if (event.key === "Escape") {
      this.close()
    }
  }

  confirmDelete(event) {
    event.preventDefault()
    
    const confirmed = confirm("Are you sure you want to delete this todo?")
    if (!confirmed) return

    const todoId = event.currentTarget.dataset.todoId
    const url = `/todos/${todoId}`
    
    fetch(url, {
      method: "DELETE",
      headers: {
        "X-CSRF-Token": document.querySelector("[name='csrf-token']").content,
        "Accept": "text/html"
      }
    })
    .then(response => {
      if (response.ok) {
        this.close()
        // Reload page để cập nhật danh sách
        window.location.reload()
      }
    })
  }
}