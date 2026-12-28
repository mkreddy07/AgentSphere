
// Display helpers only: no data access, no LLM calls.
const AIDO = {
  el(elementTag, className, textContent) {
    const element = document.createElement(elementTag);

    if (className) element.className = className;
    if (textContent) element.textContent = textContent;

    return element;
  },

  num(value) {
    const numericValue = Number(value);

    return Number.isFinite(numericValue)
      ? numericValue.toLocaleString("en-IN", {
          maximumFractionDigits: 10
        })
      : value;
  },

  entry(calculation, eventHandlers) {
    const entryContainer = this.el("article", "entry");
    const entryHeader = this.el("div", "top");

    entryHeader.append(
      this.el("span", "expr", calculation.expression),
      this.el(
        "span",
        "when",
        new Date(calculation.created_at).toLocaleString()
      )
    );

    entryContainer.append(
      entryHeader,
      this.el("div", "res", "= " + this.num(calculation.result))
    );

    if (calculation.note) {
      entryContainer.append(
        this.el("p", "note", calculation.note)
      );
    }

    if (eventHandlers) {
      const actionContainer = this.el("div", "acts");

      for (const [buttonLabel, actionHandler, buttonClass] of [
        ["Copy result", eventHandlers.copy, ""],
        ["Delete", eventHandlers.remove, "quiet"]
      ]) {
        const actionButton = this.el(
          "button",
          buttonClass,
          buttonLabel
        );

        actionButton.onclick = () => actionHandler(calculation);

        actionContainer.append(actionButton);
      }

      entryContainer.append(actionContainer);
    }

    return entryContainer;
  },

  list(containerElement, calculationItems, eventHandlers, emptyMessage) {
    containerElement.replaceChildren(
      ...calculationItems.map(calculation =>
        this.entry(calculation, eventHandlers)
      )
    );

    if (!calculationItems.length && emptyMessage) {
      containerElement.append(
        this.el("p", "empty", emptyMessage)
      );
    }
  },

  message(containerElement, messageRole, messageText) {
    const messageElement = this.el(
      "div",
      "msg " + messageRole,
      messageText
    );

    containerElement.append(messageElement);
    containerElement.scrollTop = containerElement.scrollHeight;

    return messageElement;
  },

  results(containerElement, calculationItems, eventHandlers) {
    const resultsContainer = this.el("div", "results");

    calculationItems.forEach(calculation => {
      resultsContainer.append(
        this.entry(calculation, eventHandlers)
      );
    });

    containerElement.append(resultsContainer);
    containerElement.scrollTop = containerElement.scrollHeight;
  }
};
