export interface DomainEvent<TPayload = unknown> {
  eventName: string;
  occurredAt: Date;
  payload: TPayload;
}

export interface EventBus {
  publish<TPayload>(event: DomainEvent<TPayload>): Promise<void>;
}

export class InMemoryEventBus implements EventBus {
  async publish<TPayload>(event: DomainEvent<TPayload>) {
    // Placeholder para integração futura com Kafka, SNS/SQS, RabbitMQ etc.
    void event;
  }
}

export const eventBus = new InMemoryEventBus();
