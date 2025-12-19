let cartService;

class ShoppingCartService {

    checkout() {
            const token = userService.getToken(); // Ensure this matches your userService method

            return axios.post(`${config.baseUrl}/orders`, {}, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        }

    cart = {
        items:[],
        total:0
    };

    addToCart(productId)
    {
        const url = `${config.baseUrl}/cart/products/${productId}`;
        // const headers = userService.getHeaders();

        axios.post(url, {})// ,{headers})
            .then(response => {
                this.setCart(response.data)

                this.updateCartDisplay()

            })
            .catch(error => {

                const data = {
                    error: "Add to cart failed."
                };

                templateBuilder.append("error", data, "errors")
            })
    }

    setCart(data)
    {
        this.cart = {
            items: [],
            total: 0
        }

        this.cart.total = data.total;

        for (const [key, value] of Object.entries(data.items)) {
            this.cart.items.push(value);
        }
    }

    loadCart()
    {

        const url = `${config.baseUrl}/cart`;

        axios.get(url)
            .then(response => {
                this.setCart(response.data)

                this.updateCartDisplay()

            })
            .catch(error => {

                const data = {
                    error: "Load cart failed."
                };

                templateBuilder.append("error", data, "errors")
            })

    }

loadCartPage()
{
    const main = document.getElementById("main");
    main.innerHTML = "";

    let div = document.createElement("div");
    div.classList.add("filter-box");
    main.appendChild(div);

    const contentDiv = document.createElement("div");
    contentDiv.id = "content";
    contentDiv.classList.add("content-form");

    const cartHeader = document.createElement("div");
    cartHeader.classList.add("cart-header");

    const h1 = document.createElement("h1");
    h1.innerText = "Cart";
    cartHeader.appendChild(h1);

    // --- BUTTONS ---
    const btnContainer = document.createElement("div");

    const clearBtn = document.createElement("button");
    clearBtn.classList.add("btn", "btn-danger", "me-2");
    clearBtn.innerText = "Clear";
    clearBtn.onclick = () => this.clearCart();
    btnContainer.appendChild(clearBtn);

    const checkoutBtn = document.createElement("button");
    checkoutBtn.classList.add("btn", "btn-success");
    checkoutBtn.innerText = "CHECKOUT";
    checkoutBtn.onclick = () => {
        if (this.cart.items.length === 0) {
            alert("Cart is empty!");
            return;
        }

        shoppingCartService.checkout()
            .then(response => {
                alert("Success! Order ID: " + response.data.orderId);
                this.clearCart();
            })
            .catch(error => {
                alert("Checkout failed. Error: " + error.response.status);
            });
    };
    btnContainer.appendChild(checkoutBtn);

    cartHeader.appendChild(btnContainer);
    contentDiv.appendChild(cartHeader);
    main.appendChild(contentDiv);

    // Build items
    this.cart.items.forEach(item => {
        this.buildItem(item, contentDiv);
    });

    // --- TOTAL DISPLAY ---
    if (this.cart.items.length > 0) {
        const totalDiv = document.createElement("div");
        totalDiv.style.textAlign = "right";
        totalDiv.style.padding = "20px";

        const totalH2 = document.createElement("h2");
        totalH2.classList.add("cart-total"); // Uses maroon color from main.css
        // Display the total calculated by your backend
        totalH2.innerText = `Total: $${Number(this.cart.total).toFixed(2)}`;

        totalDiv.appendChild(totalH2);
        contentDiv.appendChild(totalDiv);
    }
}

    buildItem(item, parent)
    {
        let outerDiv = document.createElement("div");
        outerDiv.classList.add("cart-item");

        let div = document.createElement("div");
        outerDiv.appendChild(div);
        let h4 = document.createElement("h4")
        h4.innerText = item.product.name;
        div.appendChild(h4);

        let photoDiv = document.createElement("div");
        photoDiv.classList.add("photo")
        let img = document.createElement("img");
        img.src = `/images/products/${item.product.imageUrl}`
        img.addEventListener("click", () => {
            showImageDetailForm(item.product.name, img.src)
        })
        photoDiv.appendChild(img)
        let priceH4 = document.createElement("h4");
        priceH4.classList.add("price");
        priceH4.innerText = `$${item.product.price}`;
        photoDiv.appendChild(priceH4);
        outerDiv.appendChild(photoDiv);

        let descriptionDiv = document.createElement("div");
        descriptionDiv.innerText = item.product.description;
        outerDiv.appendChild(descriptionDiv);

        let quantityDiv = document.createElement("div")
        quantityDiv.innerText = `Quantity: ${item.quantity}`;
        outerDiv.appendChild(quantityDiv)


        parent.appendChild(outerDiv);
    }

   clearCart()
   {
       const url = `${config.baseUrl}/cart`;
       const headers = userService.getHeaders(); // Ensure headers are included

       axios.delete(url, { headers })
            .then(response => {
                // Simply reset the local cart object
                this.cart = {
                    items: [],
                    total: 0
                };

                // Update the UI
                this.updateCartDisplay();
                this.loadCartPage();
            })
            .catch(error => {
                const data = {
                    error: "Empty cart failed."
                };
                templateBuilder.append("error", data, "errors");
            });
   }
    updateCartDisplay()
    {
        try {
            const itemCount = this.cart.items.length;
            const cartControl = document.getElementById("cart-items")

            cartControl.innerText = itemCount;
        }
        catch (e) {

        }
    }
}

// shoppingcart-service.js (at the very bottom)
const shoppingCartService = {

    checkout() {
        // Use the existing helper in your user-service.js
        const headers = userService.getHeaders();

        return axios.post(`${config.baseUrl}/orders`, {}, {
            headers: headers
        });
    }
};




document.addEventListener('DOMContentLoaded', () => {
    cartService = new ShoppingCartService();

    if(userService.isLoggedIn())
    {
        cartService.loadCart();
    }

});
