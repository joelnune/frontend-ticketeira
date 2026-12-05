// pages/events/CreateEvent.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useLocation } from "react-router-dom";
import { isAxiosError } from "axios";
import EventTypeSelector from "../../components/EventTypeSelector";
import ImageDropzone from "../../components/ImageDropzone";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { fetchAddressByCep } from "../../utils/viaCep";
import type { EventType } from "../../types/event";
import "./CreateEvent.css";

const createEventSchema = z.object({
  name: z.string().min(1, "Campo Obrigatório").max(100),
  description: z.string().min(1, "Campo Obrigatório"),
  subject_id: z.coerce
    .number({ error: "Campo Obrigatório" })
    .min(1, "Campo Obrigatório"),
  start_date: z.string().min(1, "Campo Obrigatório"),
  start_time: z.string().min(1, "Campo Obrigatório"),
  end_date: z.string().min(1, "Campo Obrigatório"),
  end_time: z.string().min(1, "Campo Obrigatório"),
  zip_code: z.string().min(1, "Campo Obrigatório"),
  street: z.string().min(1, "Campo Obrigatório"),
  number: z.string().min(1, "Campo Obrigatório"),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, "Campo Obrigatório"),
  city: z.string().min(1, "Campo Obrigatório"),
  state: z.string().min(1, "Campo Obrigatório"),
  country: z.string().min(1, "Campo Obrigatório"),
});

type CreateEventFormData = z.infer<typeof createEventSchema>;

const MAX_NAME_LENGTH = 100;

function combineDateTime(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString();
}

function isUnauthorizedError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 401;
}

interface UploadImageResponse {
  key: string;
  url: string;
}

async function uploadEventImage(
  eventId: number,
  file: File
): Promise<UploadImageResponse> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("path", `images/events/${eventId}`);

  const response = await api.post<UploadImageResponse>("/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}

async function updateEventImageUrl(
  eventId: number,
  imageUrl: string
): Promise<void> {
  await api.patch(`/events/${eventId}`, { image_url: imageUrl });
}

// TODO: implementar quando o endpoint de delete de imagem existir
async function deleteUploadedImage(imageKey: string): Promise<void> {}

export default function CreateEvent() {
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateEventFormData>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      name: "",
      description: "",
      subject_id: undefined,
      start_date: "",
      start_time: "",
      end_date: "",
      end_time: "",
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

  const nameValue = watch("name");
  const remainingChars = MAX_NAME_LENGTH - (nameValue?.length ?? 0);

  const { onBlur: zipOnBlur, ...zipRegister } = register("zip_code");

  async function handleCepBlur(event: React.FocusEvent<HTMLInputElement>) {
    zipOnBlur(event);

    const address = await fetchAddressByCep(event.target.value);

    if (!address) {
      return;
    }

    setValue("street", address.logradouro, { shouldValidate: true });
    setValue("neighborhood", address.bairro, { shouldValidate: true });
    setValue("city", address.localidade, { shouldValidate: true });
    setValue("state", address.uf, { shouldValidate: true });
  }

  function redirectToLogin() {
    navigate("/login", { state: { from: location.pathname } });
  }

  async function onSubmit(data: CreateEventFormData) {
    if (!eventType) {
      setSubmitError("Selecione o tipo de evento");
      return;
    }

    if (!user) {
      setSubmitError("Usuário não autenticado");
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    const payload = {
      name: data.name,
      type: eventType,
      subject_id: data.subject_id,
      description: data.description,
      start_date: combineDateTime(data.start_date, data.start_time),
      end_date: combineDateTime(data.end_date, data.end_time),
      user_id: user.id,
      location: {
        street: data.street,
        number: data.number,
        complement: data.complement || undefined,
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
        country: data.country,
        zip_code: data.zip_code,
      },
    };

    let createdEventId: number;

    // Etapa 1: criar evento
    try {
      setStatusMessage("Criando evento...");
      const response = await api.post("/events", payload);
      createdEventId = response.data.id;
    } catch (error) {
      setIsSubmitting(false);
      setStatusMessage(null);

      if (isUnauthorizedError(error)) {
        redirectToLogin();
        return;
      }

      setSubmitError("Não foi possível criar o evento. Tente novamente.");
      return;
    }

    // Sem imagem selecionada, encerra aqui com sucesso
    if (!image) {
      setIsSubmitting(false);
      setStatusMessage(null);
      navigate(`/events/${createdEventId}`);
      return;
    }

    // Etapa 2: enviar imagem
    let uploadResult: UploadImageResponse;
    try {
      setStatusMessage("Enviando imagem...");
      uploadResult = await uploadEventImage(createdEventId, image);
    } catch (error) {
      setIsSubmitting(false);
      setStatusMessage(null);

      if (isUnauthorizedError(error)) {
        redirectToLogin();
        return;
      }

      setSubmitError(
        `Evento criado, mas ocorreu um erro ao enviar a imagem. Acesse o evento (ID ${createdEventId}) para adicionar a imagem novamente.`
      );
      return;
    }

    // Etapa 3: salvar URL da imagem no evento
    try {
      setStatusMessage("Finalizando...");
      await updateEventImageUrl(createdEventId, uploadResult.url);
      setIsSubmitting(false);
      setStatusMessage(null);
      navigate(`/events/manage/${createdEventId}`);
    } catch (error) {
      console.error("Falha ao atualizar image_url do evento:", error);

      if (isUnauthorizedError(error)) {
        redirectToLogin();
        return;
      }

      await deleteUploadedImage(uploadResult.key);
      setSubmitError(
        `Evento criado, mas ocorreu um erro ao salvar a imagem. Acesse o evento (ID ${createdEventId}) para tentar novamente.`
      );
      setIsSubmitting(false);
      setStatusMessage(null);
      navigate('/')
    }
  }

  return (
    <div className="create-event-page">
      <h1>Criar Evento</h1>

      <section className="create-event-card">
        <h2>Tipo de evento</h2>
        <EventTypeSelector value={eventType} onChange={setEventType} />
      </section>

      <form onSubmit={handleSubmit(onSubmit)}>
        <section className="create-event-card">
          <div className="section-header">
            <h2>1. Informações básicas</h2>
            <p>Adicione as principais informações do evento.</p>
          </div>

          <div className="form-field">
            <label>
              Nome do evento <span className="required">*</span>
            </label>
            <input
              type="text"
              placeholder="Nome do evento"
              maxLength={MAX_NAME_LENGTH}
              className={errors.name ? "input-error" : ""}
              {...register("name")}
            />
            <div className="field-footer">
              {errors.name && (
                <span className="error-text">{errors.name.message}</span>
              )}
              <span className="char-counter">
                {remainingChars} caracteres restantes
              </span>
            </div>
          </div>

          <div className="form-field">
            <label>
              Descrição <span className="required">*</span>
            </label>
            <textarea
              placeholder="Descreva o evento"
              rows={4}
              className={errors.description ? "input-error" : ""}
              {...register("description")}
            />
            {errors.description && (
              <span className="error-text">{errors.description.message}</span>
            )}
          </div>

          <div className="form-field">
            <label>Imagem de divulgação (opcional)</label>
            <ImageDropzone onFileSelect={(file) => setImage(file)} />
          </div>

          <div className="form-field">
            <label>
              Assunto <span className="required">*</span>
            </label>
            <select
              className={errors.subject_id ? "input-error" : ""}
              {...register("subject_id")}
            >
              <option value="">Selecione um assunto</option>
              <option value="1">Música</option>
              <option value="2">Tecnologia</option>
              <option value="3">Esporte</option>
              <option value="4">Gastronomia</option>
              <option value="5">Negócios</option>
              <option value="6">Educação</option>
              <option value="7">Arte e Cultura</option>
              <option value="8">Saúde e Bem-estar</option>
            </select>
            {errors.subject_id && (
              <span className="error-text">{errors.subject_id.message}</span>
            )}
          </div>
        </section>

        <section className="create-event-card">
          <div className="section-header">
            <h2>2. Data e horário</h2>
            <p>Informe aos participantes quando seu evento vai acontecer.</p>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>
                Data de Início <span className="required">*</span>
              </label>
              <input
                type="date"
                className={errors.start_date ? "input-error" : ""}
                {...register("start_date")}
              />
              {errors.start_date && (
                <span className="error-text">
                  {errors.start_date.message}
                </span>
              )}
            </div>

            <div className="form-field">
              <label>
                Hora de Início <span className="required">*</span>
              </label>
              <input
                type="time"
                className={errors.start_time ? "input-error" : ""}
                {...register("start_time")}
              />
              {errors.start_time && (
                <span className="error-text">
                  {errors.start_time.message}
                </span>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>
                Data de Término <span className="required">*</span>
              </label>
              <input
                type="date"
                className={errors.end_date ? "input-error" : ""}
                {...register("end_date")}
              />
              {errors.end_date && (
                <span className="error-text">{errors.end_date.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                Hora de Término <span className="required">*</span>
              </label>
              <input
                type="time"
                className={errors.end_time ? "input-error" : ""}
                {...register("end_time")}
              />
              {errors.end_time && (
                <span className="error-text">{errors.end_time.message}</span>
              )}
            </div>
          </div>
        </section>

        <section className="create-event-card">
          <div className="section-header">
            <h2>3. Localização</h2>
            <p>Informe onde o evento vai acontecer.</p>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>
                CEP <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="00000-000"
                className={errors.zip_code ? "input-error" : ""}
                {...zipRegister}
                onBlur={handleCepBlur}
              />
              {errors.zip_code && (
                <span className="error-text">{errors.zip_code.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                Rua <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="Nome da rua"
                className={errors.street ? "input-error" : ""}
                {...register("street")}
              />
              {errors.street && (
                <span className="error-text">{errors.street.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                Número <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="123"
                className={errors.number ? "input-error" : ""}
                {...register("number")}
              />
              {errors.number && (
                <span className="error-text">{errors.number.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>Complemento (opcional)</label>
              <input
                type="text"
                placeholder="Apto, sala, etc."
                {...register("complement")}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>
                Bairro <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="Bairro"
                className={errors.neighborhood ? "input-error" : ""}
                {...register("neighborhood")}
              />
              {errors.neighborhood && (
                <span className="error-text">
                  {errors.neighborhood.message}
                </span>
              )}
            </div>

            <div className="form-field">
              <label>
                Cidade <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="Cidade"
                className={errors.city ? "input-error" : ""}
                {...register("city")}
              />
              {errors.city && (
                <span className="error-text">{errors.city.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                Estado <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="SP"
                className={errors.state ? "input-error" : ""}
                {...register("state")}
              />
              {errors.state && (
                <span className="error-text">{errors.state.message}</span>
              )}
            </div>

            <div className="form-field">
              <label>
                País <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="Brasil"
                className={errors.country ? "input-error" : ""}
                {...register("country")}
              />
              {errors.country && (
                <span className="error-text">{errors.country.message}</span>
              )}
            </div>
          </div>
        </section>

        {submitError && <p className="form-error">{submitError}</p>}

        <button type="submit" className="submit-button" disabled={isSubmitting}>
          {isSubmitting ? statusMessage ?? "Criando..." : "Continuar"}
        </button>
      </form>
    </div>
  );
}