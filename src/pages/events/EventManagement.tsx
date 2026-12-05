// pages/events/EventManagement.tsx
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { createTicketType, getEvent, getEventSessions, getEventTicketTypes, publishEvent, createEventSession, updateEventSession, deleteEventSession } from "../../api/events";
import type { Event, EventSession, TicketType } from "../../types/event";
import { isUnauthorizedError } from "../../utils/http";
import "./EventManagement.css";
import CreateTicketTypeForm from "../../components/CreateTicketTypeForm";
import { extractImageKeyFromUrl } from "../../utils/image";
import { uploadEventImage, deleteEventImage } from "../../api/images";
import { updateEventImageUrl } from "../../api/events";
import { updateEventInfo } from "../../api/events";
import Modal from "../../components/modal";
import { datetimeLocalToIso, isoToDatetimeLocal } from "../../utils/date";
import axios, { isAxiosError } from "axios";
import CreateEventSessionForm from "../../components/CreateEventSessionForm";
import ErrorPopUp from "../../components/ErrorPopUp";

type Tab = "info" | "sessions" | "tickets" | "scanners";

export default function EventManagement() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = (searchParams.get("tab") as Tab) || "info";

  const [event, setEvent] = useState<Event | null>(null);
  const [sessions, setSessions] = useState<EventSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [showTicketForm, setShowTicketForm] = useState(false);


  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showImageConfirm, setShowImageConfirm] = useState(false);
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    location: {
      zip_code: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      country: "",
    },
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [isPublishing, setIsPublishing] = useState(false);
  const [showPublishErrorModal, setShowPublishErrorModal] = useState(false);
  const [publishErrorDetail, setPublishErrorDetail] = useState("");

  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [showPublishConfirmModal, setShowPublishConfirmModal] = useState(false);
  async function handlePublish() {
    if (!event) return;
    setIsPublishing(true);

    try {
      await publishEvent(event.id);
      setEvent((prev) => (prev ? { ...prev, public: true } : prev));
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        const detail = err.response.data?.detail ?? "Erro de validação desconhecido.";
        setPublishErrorDetail(detail);
      } else {
        setPublishErrorDetail("Não foi possível publicar o evento. Tente novamente.");
      }
      setShowPublishErrorModal(true);
    } finally {
      setIsPublishing(false);
    }
  }

  function handleStartEdit() {
    if (!event) return;
    setEditForm({
      title: event.name,
      description: event.description ?? "",
      start_date: event.start_date ? isoToDatetimeLocal(event.start_date) : "",
      end_date: event.end_date ? isoToDatetimeLocal(event.end_date) : "",
      location: {
        zip_code: event.location.zip_code ?? "",
        street: event.location.street ?? "",
        number: event.location.number ?? "",
        complement: event.location.complement ?? "",
        neighborhood: event.location.neighborhood ?? "",
        city: event.location.city ?? "",
        state: event.location.state ?? "",
        country: event.location.country ?? "",
      },
    });
    setIsEditingInfo(true);
  }

  function handleLocationChange(field: keyof typeof editForm.location, value: string) {
    setEditForm((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }));
  }


  function handleCancelEdit() {
    setIsEditingInfo(false);
  }

  async function handleConfirmSave() {
    if (!event) return;

    const startIso = datetimeLocalToIso(editForm.start_date);
    const endIso = datetimeLocalToIso(editForm.end_date);

    if (new Date(endIso) <= new Date(startIso)) {
      setShowConfirmModal(false);
      setErrorMessage("A data de fim precisa ser posterior à data de início.");
      setShowErrorModal(true);
      return;
    }

    setIsSaving(true);

    try {
      await updateEventInfo(event.id, {
        title: editForm.title,
        description: editForm.description,
        start_date: startIso,
        end_date: endIso,
        location: editForm.location,
      });

      const updatedEvent = await getEvent(event.id);
      setEvent(updatedEvent);

      setIsEditingInfo(false);
      setShowConfirmModal(false);
    } catch (err) {
      console.error(err);
      setShowConfirmModal(false);
      setErrorMessage("Não foi possível salvar as alterações. Tente novamente.");
      setShowErrorModal(true);
    } finally {
      setIsSaving(false);
    }
  }

  function handlePencilClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setShowImageConfirm(true);

    e.target.value = ""; // permite escolher o mesmo arquivo de novo no futuro
  }

  function handleCancelImageChange() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedImageFile(null);
    setPreviewUrl(null);
    setShowImageConfirm(false);
    setImageError(null);
  }

  async function handleConfirmImageChange() {
    if (!selectedImageFile || !event) return;

    setIsUpdatingImage(true);
    setImageError(null);

    try {
      if (event.image_url) {
        const oldKey = extractImageKeyFromUrl(event.image_url);
        try {
          await deleteEventImage(oldKey);
        } catch (err) {
          // delete é idempotente e raramente falha; se falhar, não bloqueia a atualização
          console.error("Falha ao excluir imagem antiga:", err);
        }
      }

      const { url } = await uploadEventImage(selectedImageFile, `images/events/${event.id}`);
      await updateEventImageUrl(event.id, url);

      setEvent((prev) => (prev ? { ...prev, image_url: url } : prev));
      handleCancelImageChange();
    } catch (err) {
      console.error(err);
      setImageError("Não foi possível atualizar a imagem. Tente novamente.");
    } finally {
      setIsUpdatingImage(false);
    }
  }

  useEffect(() => {
    if (!eventId) return;

    const id = Number(eventId);
    setIsLoading(true);
    setLoadError(null);

    Promise.all([getEvent(id), getEventSessions(id), getEventTicketTypes(id)])
      .then(([eventData, sessionsData, ticketTypesData]) => {
        setEvent(eventData);
        setSessions(sessionsData);
        setTicketTypes(ticketTypesData);
      })
      .catch((error) => {
        if (isUnauthorizedError(error)) {
          navigate("/login", { state: { from: `/events/manage/${id}` } });
          return;
        }
        setLoadError("Não foi possível carregar o evento.");
      })
      .finally(() => setIsLoading(false));
  }, [eventId, navigate]);



  async function handleCreateTicketType(data: {
    name: string;
    description: string;
    price: number;
    quantity: number;
    session_ids: number[];
  }) {
    if (!eventId) return;
    const newTicket = await createTicketType(Number(eventId), data);
    setTicketTypes((prev) => [...prev, newTicket]);
    setShowTicketForm(false);
  }

  async function handleDeleteSession(sessionId: number) {
    if (!eventId) return;

    try {
      await deleteEventSession(Number(eventId), sessionId);
      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
    } catch (error) {
      setSessionError(extractErrorMessage(error));
    }
  }


  function changeTab(tab: Tab) {
    setSearchParams({ tab });
  }



  if (isLoading) return <p className="state-message">Carregando...</p>;
  if (loadError) return <p className="state-message error">{loadError}</p>;
  if (!event) return null;

  function formatSessionDate(value: string) {
    return new Date(value).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  function formatSessionTime(value: string) {
    return new Date(value).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getSessionStatus(startsAt: string, endsAt: string) {
    const now = Date.now();
    const start = new Date(startsAt).getTime();
    const end = new Date(endsAt).getTime();

    if (now < start) return { label: "Em breve", style: "upcoming" as const };
    if (now > end) return { label: "Encerrada", style: "ended" as const };
    return { label: "Acontecendo agora", style: "live" as const };
  }

  async function handleCreateSession(data: { starts_at: string; ends_at: string }) {
    console.log("handle create session")
    if (!eventId) return;

    try {
      const newSession = await createEventSession(Number(eventId), data);
      setSessions((prev) => [...prev, newSession]);
      setShowSessionForm(false);
      setSessionError(null);
    } catch (error) {
      console.log("ENTROU NO CATCH", error);
      setSessionError(extractErrorMessage(error));
    }
  }

  function extractErrorMessage(error: unknown): string {
    if (isAxiosError(error)) {
      const detail = error.response?.data?.detail;

      if (typeof detail === "string") {
        return detail;
      }

      if (Array.isArray(detail) && detail.length > 0 && detail[0]?.msg) {
        const rawMsg = detail[0].msg as string;
        return rawMsg.replace(/^Value error,\s*/i, "");
      }
    }

    return "Erro ao criar sessão. Tente novamente.";
  }



  function openPublishConfirm() {
    setShowPublishConfirmModal(true);
  }

  async function confirmPublish() {
    setShowPublishConfirmModal(false);
    await handlePublish();
  }
  return (
    <div>
      <ErrorPopUp
        message={sessionError}
        onClose={() => setSessionError(null)}
      />

      <div className="event-management">
        <div className="event-hero card">
          <div className="event-hero-image-wrapper">
            {event.image_url ? (
              <img src={event.image_url} alt={event.name} className="event-hero-image" />
            ) : (
              <div className="event-hero-placeholder">Sem imagem</div>
            )}

            <button
              type="button"
              className="event-hero-edit-button"
              onClick={handlePencilClick}
              aria-label="Alterar imagem do evento"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>

          <div className="event-hero-content">
            <h1>{event.name}</h1>
            <span className={`status-badge ${event.public ? "public" : "private"}`}>
              {event.public ? "Publicado" : "Não publicado"}
            </span>
          </div>
        </div>

        {showConfirmModal && (
          <Modal title="Confirmar alterações" onClose={() => setShowConfirmModal(false)}>
            <p>Deseja salvar as alterações feitas nas informações do evento?</p>
            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSaving}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="edit-button"
                onClick={handleConfirmSave}
                disabled={isSaving}
              >
                {isSaving ? "Salvando..." : "Confirmar"}
              </button>
            </div>
          </Modal>
        )}

        {showErrorModal && (
          <Modal title="Erro ao salvar" onClose={() => setShowErrorModal(false)}>
            <p>{errorMessage}</p>
            <div className="modal-actions">
              <button type="button" className="edit-button" onClick={() => setShowErrorModal(false)}>
                Fechar
              </button>
            </div>
          </Modal>
        )}

        {showImageConfirm && previewUrl && (
          <div className="modal-overlay">
            <div className="modal-content card">
              <h2 className="modal-content-title">Atualizar imagem do evento</h2>
              <img src={previewUrl} alt="Pré-visualização" className="modal-preview-image" />

              {imageError && <p className="form-error">{imageError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={handleConfirmImageChange}
                  disabled={isUpdatingImage}
                >
                  {isUpdatingImage ? "Atualizando..." : "Confirmar atualização"}
                </button>
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCancelImageChange}
                  disabled={isUpdatingImage}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="tabs-nav">
          <button
            className={activeTab === "info" ? "tab-pill active" : "tab-pill"}
            onClick={() => changeTab("info")}
          >
            Informações
          </button>
          <button
            className={activeTab === "sessions" ? "tab-pill active" : "tab-pill"}
            onClick={() => changeTab("sessions")}
          >
            Sessões
          </button>
          <button
            className={activeTab === "tickets" ? "tab-pill active" : "tab-pill"}
            onClick={() => changeTab("tickets")}
          >
            Ingressos
          </button>
          <button
            className={activeTab === "scanners" ? "tab-pill active" : "tab-pill"}
            onClick={() => changeTab("scanners")}
          >
            Escaneadores
          </button>
        </div>

        <div className="card content-card">
          {activeTab === "info" && (
            <div className="info-form">
              <div className="field-box full-width">
                <span className="field-label">Nome do evento</span>
                {isEditingInfo ? (
                  <input
                    type="text"
                    className="field-input"
                    value={editForm.title}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                  />
                ) : (
                  <span className="field-value">{event.name}</span>
                )}
              </div>

              <div className="field-box full-width">
                <span className="field-label">Descrição</span>
                {isEditingInfo ? (
                  <textarea
                    className="field-input"
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                ) : (
                  <span className="field-value">{event.description}</span>
                )}
              </div>

              <div className="field-box">
                <span className="field-label">Início</span>
                {isEditingInfo ? (
                  <input
                    type="datetime-local"
                    className="field-input"
                    value={editForm.start_date}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, start_date: e.target.value }))}
                  />
                ) : (
                  <span className="field-value">
                    {new Date(event.start_date).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="field-box">
                <span className="field-label">Fim</span>
                {isEditingInfo ? (
                  <input
                    type="datetime-local"
                    className="field-input"
                    value={editForm.end_date}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, end_date: e.target.value }))}
                  />
                ) : (
                  <span className="field-value">
                    {new Date(event.end_date).toLocaleString()}
                  </span>
                )}
              </div>

              <div className="location-section full-width">
                <h3 className="location-section__title">Endereço</h3>

                <div className="location-section__grid">
                  <div className="field-box">
                    <span className="field-label">CEP</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.zip_code}
                        onChange={(e) => handleLocationChange("zip_code", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.zip_code}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Rua</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.street}
                        onChange={(e) => handleLocationChange("street", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.street}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Número</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.number}
                        onChange={(e) => handleLocationChange("number", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.number}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Complemento</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.complement}
                        onChange={(e) => handleLocationChange("complement", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.complement || "-"}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Bairro</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.neighborhood}
                        onChange={(e) => handleLocationChange("neighborhood", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.neighborhood}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Cidade</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.city}
                        onChange={(e) => handleLocationChange("city", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.city}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">Estado</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.state}
                        onChange={(e) => handleLocationChange("state", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.state}</span>
                    )}
                  </div>

                  <div className="field-box">
                    <span className="field-label">País</span>
                    {isEditingInfo ? (
                      <input
                        type="text"
                        className="field-input"
                        value={editForm.location.country}
                        onChange={(e) => handleLocationChange("country", e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{event.location.country}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-actions full-width">
                {isEditingInfo ? (
                  <>
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => setShowConfirmModal(true)}
                      disabled={isSaving}
                    >
                      Salvar alterações
                    </button>
                  </>
                ) : (
                  <button type="button" className="edit-button" onClick={handleStartEdit}>
                    Editar informações
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === "sessions" && (
            <div>
              {sessions.length === 0 && (
                <p className="empty-message">Nenhuma sessão cadastrada.</p>
              )}

              {sessions.length > 0 && (
                <div className="session-list">
                  {sessions.map((session) => {
                    const status = getSessionStatus(session.starts_at, session.ends_at);
                    return (
                      <div key={session.id} className="session-card">
                        <div className="session-date-column">
                          <span className="session-date">
                            {formatSessionDate(session.starts_at)}
                          </span>
                          <span className="session-time">
                            {formatSessionTime(session.starts_at)} — {formatSessionTime(session.ends_at)}
                          </span>
                        </div>
                        
                        <div className="session-right-elements">
                          <span className={`session-badge session-badge--${status.style}`}>
                            {status.label}
                          </span>
                          {!event.public && (
                            <button
                              type="button"
                              className="session-delete-button"
                              onClick={() => handleDeleteSession(session.id)}
                              aria-label="Excluir sessão"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "tickets" && (
            <div>
              {!showTicketForm && ticketTypes.length === 0 && (
                <p className="empty-message">Nenhum tipo de ingresso foi criado</p>
              )}

              {!showTicketForm && ticketTypes.length > 0 && (
                <div className="list-stack">
                  {ticketTypes.map((ticket) => (
                    <div key={ticket.id} className="ticket-card">
                      <div className="ticket-card__main">
                        <h3 className="ticket-card__name">{ticket.name}</h3>
                        <p className="ticket-card__description">{ticket.description}</p>
                      </div>

                      <div className="ticket-card__divider" />

                      <div className="ticket-card__details">
                        <div className="ticket-detail">
                          <span className="ticket-detail__label">Preço</span>
                          <span className="ticket-detail__value">
                            R$ {Number(ticket.current_batch?.price ?? 0).toFixed(2)}
                          </span>
                        </div>

                        <div className="ticket-detail">
                          <span className="ticket-detail__label">Total</span>
                          <span className="ticket-detail__value">
                            {ticket.current_batch?.quantity ?? 0}
                          </span>
                        </div>

                        <div className="ticket-detail">
                          <span className="ticket-detail__label">Disponíveis</span>
                          <span className="ticket-detail__value">
                            {ticket.current_batch?.available_quantity ?? 0}
                          </span>
                        </div>

                        <div className="ticket-detail">
                          <span className="ticket-detail__label">Vendidos</span>
                          <span className="ticket-detail__value">
                            {ticket.current_batch?.sold_quantity ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showTicketForm && (
                <CreateTicketTypeForm
                  sessions={sessions}
                  onSubmit={handleCreateTicketType}
                  onCancel={() => setShowTicketForm(false)}
                />
              )}
            </div>
          )}

          {activeTab === "scanners" && (
            <div>
              <h2> Adicionar escaneador</h2>
            </div>
          )}
        </div>



        {activeTab === "sessions" && (
          <div>
            <div className="tab-actions">
              <div className="tooltip-wrapper">
                {!showSessionForm && (<button
                  type="button"
                  className="edit-button"
                  disabled={event.type === "padrao"}
                  onClick={() => setShowSessionForm(true)}
                >
                  + Nova sessão
                </button>)}


                {event.type === "padrao" && (
                  <span className="tooltip-balloon">
                    Eventos do tipo padrão não podem ter mais de uma sessão.
                  </span>
                )}
              </div>
            </div>

            {showSessionForm && (
              <CreateEventSessionForm
                onSubmit={handleCreateSession}
                onCancel={() => setShowSessionForm(false)}
              />
            )}


          </div>
        )}

        {activeTab === "tickets" && !showTicketForm && (
          <div className="tab-actions">
            <div className="tooltip-wrapper">
              <button
                type="button"
                className="edit-button"
                disabled={sessions.length === 0} //
                onClick={() => setShowTicketForm(true)}
              >+ Novo ingresso
              </button>

              {sessions.length === 0 && (
                <span className="tooltip-balloon">
                  Crie uma sessão antes de adicionar ingressos.
                </span>
              )}
            </div>
          </div>
        )}


        <button
          type="button"
          className="publish-button"
          onClick={openPublishConfirm}
          disabled={isPublishing}
        >
          {isPublishing ? "Publicando..." : "Publicar evento"}
        </button>

        {showPublishConfirmModal && (
          <Modal title="Confirmar publicação" onClose={() => setShowPublishConfirmModal(false)}>
            <p>Tem certeza que deseja publicar este evento?</p>
            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowPublishConfirmModal(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="publish-button"
                onClick={confirmPublish}
              >
                Confirmar
              </button>
            </div>
          </Modal>
        )}

        {showPublishErrorModal && (
          <Modal title="Erro ao publicar evento" onClose={() => setShowPublishErrorModal(false)}>
            <p>{publishErrorDetail}</p>
            <div className="modal-actions">
              <button
                type="button"
                className="publish-button"
                onClick={() => setShowPublishErrorModal(false)}
              >
                Fechar
              </button>
            </div>
          </Modal>
        )}

      </div>
    </div>
  );
}