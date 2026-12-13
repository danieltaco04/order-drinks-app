from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

import models
import schemas


def create_order(db: Session, data: schemas.OrderCreate) -> models.Order:
    order = models.Order(
        table=data.table,
        name=data.name,
        comment=data.comment,
        items=[models.OrderItem(drink=i.drink, quantity=i.quantity) for i in data.items],
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def get_orders(db: Session) -> list[models.Order]:
    stmt = (
        select(models.Order)
        .options(selectinload(models.Order.items))
        .order_by(models.Order.id.desc())
    )
    return list(db.scalars(stmt))


def get_order(db: Session, order_id: int) -> models.Order | None:
    stmt = (
        select(models.Order)
        .options(selectinload(models.Order.items))
        .where(models.Order.id == order_id)
    )
    return db.scalar(stmt)


def complete_order(db: Session, order_id: int) -> models.Order | None:
    order = get_order(db, order_id)
    if order:
        order.is_completed = True
        db.commit()
        db.refresh(order)
    return order
