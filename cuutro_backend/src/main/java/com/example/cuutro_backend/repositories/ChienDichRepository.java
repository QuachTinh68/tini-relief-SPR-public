package com.example.cuutro_backend.repositories;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.cuutro_backend.entities.ChienDich;
import com.example.cuutro_backend.repositories.projections.CampaignActivityProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDetailProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorFeedProjection;
import com.example.cuutro_backend.repositories.projections.CampaignDonorLedgerProjection;
import com.example.cuutro_backend.repositories.projections.CampaignListItemProjection;
import com.example.cuutro_backend.repositories.projections.CampaignMapItemProjection;
import com.example.cuutro_backend.repositories.projections.CampaignMapSummaryProjection;
import com.example.cuutro_backend.repositories.projections.CampaignNeedProjection;

public interface ChienDichRepository extends JpaRepository<ChienDich, UUID> {
    @Query(value = """
            select
              c.id as id,
              c.name as name,
              c.description as description,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.status as status,
              c.public_slug as publicSlug,
              coalesce(sp.name, '') as stagingPointName,
              coalesce(sp.contact_name, '') as stagingVolunteerName,
              coalesce(sp.contact_phone, '') as stagingVolunteerPhone,
              c.fundraising_end_at as fundraisingEndAt,
              c.created_at as createdAt,
              coalesce((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) +
              coalesce((
                select sum(coalesce(ti.received_qty, 0) * coalesce(n.estimated_unit_value, 0))
                from tiep_nhan_item ti
                join dong_gop_item di on di.id = ti.dong_gop_item_id
                join tiep_nhan tn on tn.id = ti.tiep_nhan_id
                left join nhu_cau n on n.id = di.nhu_cau_id
                where tn.chien_dich_id = c.id
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            left join lateral (
              select dt.name, dt.contact_name, dt.contact_phone
              from chien_dich_diem_tap_ket cd_dtk
              join diem_tap_ket dt on dt.id = cd_dtk.diem_tap_ket_id
              where cd_dtk.chien_dich_id = c.id
              order by dt.name asc
              limit 1
            ) sp on true
            where c.id = :campaignId
              and c.status <> 'DRAFT'
            """, nativeQuery = true)
    CampaignDetailProjection findCampaignDetailById(@Param("campaignId") UUID campaignId);

    @Query(value = """
            select
              n.id as id,
              cast(n.kind as text) as kind,
              coalesce(v.name, n.ten_tu_do, 'Nhu cầu') as name,
              n.unit as unit,
              n.required_qty as requiredQty,
              n.required_amount as requiredAmount,
              n.estimated_unit_value as estimatedUnitValue,
              coalesce((
                select sum(
                  case
                    when cast(d.status as text) in ('REJECTED', 'CANCELLED', 'CONFIRMED', 'COMPLETED') then 0
                    when coalesce((
                      select sum(coalesce(ti.received_qty, 0))
                      from tiep_nhan_item ti
                      where ti.dong_gop_item_id = di.id
                    ), 0) > 0 then 0
                    else coalesce(di.pledged_qty, 0)
                  end
                )
                from dong_gop_item di
                join dong_gop d on d.id = di.dong_gop_id
                where di.nhu_cau_id = n.id
                  and di.pledged_qty is not null
              ), 0) as registeredQty,
              coalesce((
                select sum(sub.line_qty)
                from (
                  select
                    case
                      when coalesce((
                        select sum(coalesce(ti.received_qty, 0))
                        from tiep_nhan_item ti
                        where ti.dong_gop_item_id = di_line.id
                      ), 0) > 0 then coalesce((
                        select sum(coalesce(ti.received_qty, 0))
                        from tiep_nhan_item ti
                        where ti.dong_gop_item_id = di_line.id
                      ), 0)
                      when cast(d_line.status as text) in ('CONFIRMED', 'COMPLETED') then coalesce(di_line.pledged_qty, 0)
                      else 0
                    end as line_qty
                  from dong_gop_item di_line
                  join dong_gop d_line on d_line.id = di_line.dong_gop_id
                  where di_line.nhu_cau_id = n.id
                    and cast(d_line.status as text) not in ('REJECTED', 'CANCELLED')
                ) sub
              ), 0) as receivedQty,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                join dong_gop_item di on di.dong_gop_id = d.id
                where di.nhu_cau_id = n.id
                  and t.status = 'VERIFIED'
              ), 0) as receivedAmount
            from nhu_cau n
            left join vat_pham v on v.id = n.vat_pham_id
            where n.chien_dich_id = :campaignId
              and n.status in ('OPEN', 'PARTIAL', 'FULFILLED')
            order by n.priority asc, n.created_at asc
            """, nativeQuery = true)
    java.util.List<CampaignNeedProjection> findCampaignNeedsByCampaignId(@Param("campaignId") UUID campaignId);

    @Query(value = """
            select
              h.id as id,
              h.title as title,
              h.description as description,
              h.created_at as created_at,
              h.start_at as start_at
            from hoat_dong h
            where h.chien_dich_id = :campaignId
            order by coalesce(h.start_at, h.created_at) desc nulls last
            limit 30
            """, nativeQuery = true)
    java.util.List<CampaignActivityProjection> findCampaignActivitiesByCampaignId(@Param("campaignId") UUID campaignId);

    @Query(value = """
            select
              d.id as id,
              d.created_at as created_at,
              case when d.is_anonymous then 'Ẩn danh' else coalesce(u.full_name, 'Người ủng hộ') end as donor_name,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                where t.dong_gop_id = d.id
                  and t.status = 'VERIFIED'
              ), 0) as verified_cash,
              (
                select cast(di.kind as text)
                from dong_gop_item di
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_item_kind,
              (
                select di.pledged_qty
                from dong_gop_item di
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_item_qty,
              (
                select di.unit
                from dong_gop_item di
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_item_unit,
              (
                select coalesce(vp.name, di.ten_tu_do, nc.ten_tu_do, 'Đóng góp')
                from dong_gop_item di
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                left join vat_pham vp on vp.id = coalesce(di.vat_pham_id, nc.vat_pham_id)
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_need_label,
              (
                select coalesce(
                  di.pledged_qty,
                  case when cast(di.kind as text) <> 'CASH' then 1 else 0 end
                )
                from dong_gop_item di
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_pledged_qty,
              (
                select coalesce(
                  di.unit,
                  nc.unit,
                  case
                    when cast(di.kind as text) = 'ASSET' then 'chiếc'
                    when cast(di.kind as text) = 'ITEM' then 'đơn vị'
                    else ''
                  end
                )
                from dong_gop_item di
                left join nhu_cau nc on nc.id = di.nhu_cau_id
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_unit,
              (
                select coalesce(di.pledged_amount, 0)
                from dong_gop_item di
                where di.dong_gop_id = d.id
                order by di.id
                limit 1
              ) as first_pledged_amount
            from dong_gop d
            left join users u on u.id = d.user_id
            where d.chien_dich_id = :campaignId
            order by d.created_at desc
            limit 20
            """, nativeQuery = true)
    java.util.List<CampaignDonorFeedProjection> findRecentDonationsByCampaignId(@Param("campaignId") UUID campaignId);

    @Query(value = """
            select
              d.id as donation_id,
              d.created_at as created_at,
              coalesce(cast(d.status as text), 'PLEDGED') as donation_status,
              case
                when d.is_anonymous then 'Người ủng hộ ẩn danh'
                else coalesce(
                  (select max(t.counterparty_name) from giao_dich_tien t
                   where t.dong_gop_id = d.id and t.counterparty_name is not null and trim(t.counterparty_name) <> ''),
                  u.full_name,
                  d.donor_display_name,
                  'Người ủng hộ'
                )
              end as donor_name,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                where t.dong_gop_id = d.id
                  and cast(t.status as text) = 'VERIFIED'
              ), 0) as display_cash,
              (
                select cast(t.status as text)
                from giao_dich_tien t
                where t.dong_gop_id = d.id
                order by t.id
                limit 1
              ) as cash_payment_status,
              (
                select t.paid_at
                from giao_dich_tien t
                where t.dong_gop_id = d.id
                order by t.id
                limit 1
              ) as cash_paid_at,
              cast(di.kind as text) as first_item_kind,
              di.nhu_cau_id as first_need_id,
              coalesce(vp.name, di.ten_tu_do, nc.ten_tu_do, 'Đóng góp') as first_need_label,
              coalesce(
                di.pledged_qty,
                case when cast(di.kind as text) <> 'CASH' then 1 else 0 end
              ) as first_pledged_qty,
              coalesce(
                di.unit,
                nc.unit,
                case
                  when cast(di.kind as text) = 'ASSET' then 'chiếc'
                  when cast(di.kind as text) = 'ITEM' then 'đơn vị'
                  else ''
                end
              ) as first_unit,
              coalesce(di.pledged_amount, 0) as first_pledged_amount
            from dong_gop d
            left join users u on u.id = d.user_id
            join dong_gop_item di on di.dong_gop_id = d.id
            left join nhu_cau nc on nc.id = di.nhu_cau_id
            left join vat_pham vp on vp.id = coalesce(di.vat_pham_id, nc.vat_pham_id)
            where d.chien_dich_id = :campaignId
              and lower(coalesce(di.unit, '')) not in ('liên hệ', 'lien he', 'tệp', 'tep')
              and (
                cast(di.kind as text) <> 'CASH'
                or exists (
                  select 1
                  from giao_dich_tien tv
                  where tv.dong_gop_id = d.id
                    and cast(tv.status as text) = 'VERIFIED'
                )
              )
              and (:q is null or :q = '' or (
                (case when d.is_anonymous then 'Nguoi ung ho an danh' else coalesce(u.full_name, d.donor_display_name, '') end) ilike concat('%', :q, '%')
                or exists (
                  select 1 from giao_dich_tien tq
                  where tq.dong_gop_id = d.id
                    and coalesce(tq.counterparty_name, '') ilike concat('%', :q, '%')
                )
              ))
              and (:kind is null or :kind = '' or cast(di.kind as text) = :kind)
              and (:needId is null or di.nhu_cau_id = :needId)
            order by d.created_at desc, di.id
            limit 200
            """, nativeQuery = true)
    java.util.List<CampaignDonorLedgerProjection> findDonationLedgerByCampaignId(
            @Param("campaignId") UUID campaignId,
            @Param("q") String q,
            @Param("kind") String kind,
            @Param("needId") UUID needId
    );

    @Query(value = """
            select
              c.id as id,
              c.name as name,
              c.description as description,
              cast(c.status as text) as status,
              cast(c.support_status as text) as supportStatus,
              c.is_sos as isSos,
              c.verified_at as verifiedAt,
              coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
              coalesce(dm_primary.name, 'Chưa phân loại') as categoryName,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.fundraising_start_at as fundraisingStartAt,
              c.fundraising_end_at as fundraisingEndAt,
              c.created_at as createdAt,
              coalesce(nullif((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0), (
                select sum(coalesce(yc.amount, 0))
                from yeu_cau_nhu_cau yc
                where yc.yeu_cau_id = c.yeu_cau_id
                  and yc.amount is not null
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            left join yeu_cau y on y.id = c.yeu_cau_id
            left join lateral (
              select dm.name
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
              order by cdm.is_primary desc, cdm.created_at asc
              limit 1
            ) dm_primary on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            where c.status <> 'DRAFT'
              and (
                :status is null or :status = ''
                or (
                  upper(:status) = 'READY'
                  and (c.fundraising_start_at is null or c.fundraising_start_at > now())
                )
                or (
                  upper(:status) = 'FUNDRAISING_OPEN'
                  and c.fundraising_start_at is not null
                  and c.fundraising_end_at is not null
                  and c.fundraising_start_at <= now()
                  and c.fundraising_end_at > now()
                )
                or (
                  upper(:status) = 'CLOSED'
                  and c.fundraising_end_at is not null
                  and c.fundraising_end_at <= now()
                )
                or (
                  upper(:status) not in ('READY', 'FUNDRAISING_OPEN', 'CLOSED')
                  and c.status = cast(:status as chien_dich_status)
                )
              )
              and (
                :search is null or :search = ''
                or c.name ilike concat('%', :search, '%')
                or coalesce(c.description, '') ilike concat('%', :search, '%')
              )
              and (
                :category is null or :category = ''
                or exists (
                  select 1
                  from chien_dich_danh_muc cdm2
                  join danh_muc dm2 on dm2.id = cdm2.danh_muc_id
                  where cdm2.chien_dich_id = c.id
                    and (
                      dm2.code ilike concat('%', :category, '%')
                      or dm2.name ilike concat('%', :category, '%')
                    )
                )
              )
            order by c.created_at desc
            """,
            countQuery = """
            select count(*)
            from chien_dich c
            where c.status <> 'DRAFT'
              and (
                :status is null or :status = ''
                or (
                  upper(:status) = 'READY'
                  and (c.fundraising_start_at is null or c.fundraising_start_at > now())
                )
                or (
                  upper(:status) = 'FUNDRAISING_OPEN'
                  and c.fundraising_start_at is not null
                  and c.fundraising_end_at is not null
                  and c.fundraising_start_at <= now()
                  and c.fundraising_end_at > now()
                )
                or (
                  upper(:status) = 'CLOSED'
                  and c.fundraising_end_at is not null
                  and c.fundraising_end_at <= now()
                )
                or (
                  upper(:status) not in ('READY', 'FUNDRAISING_OPEN', 'CLOSED')
                  and c.status = cast(:status as chien_dich_status)
                )
              )
              and (
                :search is null or :search = ''
                or c.name ilike concat('%', :search, '%')
                or coalesce(c.description, '') ilike concat('%', :search, '%')
              )
              and (
                :category is null or :category = ''
                or exists (
                  select 1
                  from chien_dich_danh_muc cdm2
                  join danh_muc dm2 on dm2.id = cdm2.danh_muc_id
                  where cdm2.chien_dich_id = c.id
                    and (
                      dm2.code ilike concat('%', :category, '%')
                      or dm2.name ilike concat('%', :category, '%')
                    )
                )
              )
            """,
            nativeQuery = true)
    Page<CampaignListItemProjection> findCampaignListItems(
            @Param("status") String status,
            @Param("category") String category,
            @Param("search") String search,
            Pageable pageable
    );

    @Query(value = """
            select
              c.id as id,
              c.name as name,
              c.description as description,
              cast(c.status as text) as status,
              cast(c.support_status as text) as supportStatus,
              c.is_sos as isSos,
              c.verified_at as verifiedAt,
              coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
              coalesce(dm_primary.name, 'Chưa phân loại') as categoryName,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.fundraising_start_at as fundraisingStartAt,
              c.fundraising_end_at as fundraisingEndAt,
              c.created_at as createdAt,
              coalesce(nullif((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0), (
                select sum(coalesce(yc.amount, 0))
                from yeu_cau_nhu_cau yc
                where yc.yeu_cau_id = c.yeu_cau_id
                  and yc.amount is not null
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            left join yeu_cau y on y.id = c.yeu_cau_id
            left join lateral (
              select dm.name
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
              order by cdm.is_primary desc, cdm.created_at asc
              limit 1
            ) dm_primary on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            where c.status <> 'DRAFT'
              and c.status <> 'READY'
              and (
                :status is null or :status = ''
                or (
                  upper(:status) = 'READY'
                  and (c.fundraising_start_at is null or c.fundraising_start_at > now())
                )
                or (
                  upper(:status) = 'FUNDRAISING_OPEN'
                  and c.fundraising_start_at is not null
                  and c.fundraising_end_at is not null
                  and c.fundraising_start_at <= now()
                  and c.fundraising_end_at > now()
                )
                or (
                  upper(:status) = 'CLOSED'
                  and c.fundraising_end_at is not null
                  and c.fundraising_end_at <= now()
                )
                or (
                  upper(:status) not in ('READY', 'FUNDRAISING_OPEN', 'CLOSED')
                  and c.status = cast(:status as chien_dich_status)
                )
              )
              and (
                :search is null or :search = ''
                or c.name ilike concat('%', :search, '%')
                or coalesce(c.description, '') ilike concat('%', :search, '%')
              )
              and (
                :category is null or :category = ''
                or exists (
                  select 1
                  from chien_dich_danh_muc cdm2
                  join danh_muc dm2 on dm2.id = cdm2.danh_muc_id
                  where cdm2.chien_dich_id = c.id
                    and (
                      dm2.code ilike concat('%', :category, '%')
                      or dm2.name ilike concat('%', :category, '%')
                    )
                )
              )
            order by c.created_at desc
            """,
            countQuery = """
            select count(*)
            from chien_dich c
            where c.status <> 'DRAFT'
              and c.status <> 'READY'
              and (
                :status is null or :status = ''
                or (
                  upper(:status) = 'READY'
                  and (c.fundraising_start_at is null or c.fundraising_start_at > now())
                )
                or (
                  upper(:status) = 'FUNDRAISING_OPEN'
                  and c.fundraising_start_at is not null
                  and c.fundraising_end_at is not null
                  and c.fundraising_start_at <= now()
                  and c.fundraising_end_at > now()
                )
                or (
                  upper(:status) = 'CLOSED'
                  and c.fundraising_end_at is not null
                  and c.fundraising_end_at <= now()
                )
                or (
                  upper(:status) not in ('READY', 'FUNDRAISING_OPEN', 'CLOSED')
                  and c.status = cast(:status as chien_dich_status)
                )
              )
              and (
                :search is null or :search = ''
                or c.name ilike concat('%', :search, '%')
                or coalesce(c.description, '') ilike concat('%', :search, '%')
              )
              and (
                :category is null or :category = ''
                or exists (
                  select 1
                  from chien_dich_danh_muc cdm2
                  join danh_muc dm2 on dm2.id = cdm2.danh_muc_id
                  where cdm2.chien_dich_id = c.id
                    and (
                      dm2.code ilike concat('%', :category, '%')
                      or dm2.name ilike concat('%', :category, '%')
                    )
                )
              )
            """,
            nativeQuery = true)
    Page<CampaignListItemProjection> findCampaignListItemsPublic(
            @Param("status") String status,
            @Param("category") String category,
            @Param("search") String search,
            Pageable pageable
    );

    @Query(value = """
            select
              c.id as id,
              c.name as name,
              cast(c.status as text) as status,
              cast(c.support_status as text) as supportStatus,
              coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
              y.address_text as addressText,
              cast(coalesce(ST_Y(y.geom::geometry), y.lat) as double precision) as lat,
              cast(coalesce(ST_X(y.geom::geometry), y.lng) as double precision) as lng,
              coalesce(dm_primary.name, 'Chưa phân loại') as categoryName,
              coalesce(dm_codes.codes, '') as categoryCodes,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.fundraising_end_at as fundraisingEndAt,
              greatest(c.updated_at, coalesce(y.updated_at, c.updated_at)) as updatedAt,
              coalesce((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) +
              coalesce((
                select sum(coalesce(ti.received_qty, 0) * coalesce(n.estimated_unit_value, 0))
                from tiep_nhan_item ti
                join dong_gop_item di on di.id = ti.dong_gop_item_id
                join tiep_nhan tn on tn.id = ti.tiep_nhan_id
                left join nhu_cau n on n.id = di.nhu_cau_id
                where tn.chien_dich_id = c.id
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            join yeu_cau y on y.id = c.yeu_cau_id
            left join lateral (
              select dm.name
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
              order by cdm.is_primary desc, cdm.created_at asc
              limit 1
            ) dm_primary on true
            left join lateral (
              select string_agg(distinct lower(dm.code), ',' order by lower(dm.code)) as codes
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
            ) dm_codes on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            where c.status <> 'DRAFT'
              and coalesce(ST_Y(y.geom::geometry), y.lat) is not null
              and coalesce(ST_X(y.geom::geometry), y.lng) is not null
              and (:status is null or :status = '' or c.status = cast(:status as chien_dich_status))
              and (
                :search is null or :search = ''
                or c.name ilike concat('%', :search, '%')
                or coalesce(c.description, '') ilike concat('%', :search, '%')
                or coalesce(y.address_text, '') ilike concat('%', :search, '%')
                or coalesce(y.normalized_address, '') ilike concat('%', :search, '%')
              )
              and (
                :category is null or :category = ''
                or exists (
                  select 1
                  from chien_dich_danh_muc cdm2
                  join danh_muc dm2 on dm2.id = cdm2.danh_muc_id
                  where cdm2.chien_dich_id = c.id
                    and (
                      dm2.code ilike concat('%', :category, '%')
                      or dm2.name ilike concat('%', :category, '%')
                    )
                )
              )
              and (:minLat is null or coalesce(ST_Y(y.geom::geometry), y.lat) >= :minLat)
              and (:maxLat is null or coalesce(ST_Y(y.geom::geometry), y.lat) <= :maxLat)
              and (:minLng is null or coalesce(ST_X(y.geom::geometry), y.lng) >= :minLng)
              and (:maxLng is null or coalesce(ST_X(y.geom::geometry), y.lng) <= :maxLng)
            order by updatedAt desc
            limit :limit
            """, nativeQuery = true)
    java.util.List<CampaignMapItemProjection> findCampaignMapItems(
            @Param("status") String status,
            @Param("category") String category,
            @Param("search") String search,
            @Param("minLat") Double minLat,
            @Param("maxLat") Double maxLat,
            @Param("minLng") Double minLng,
            @Param("maxLng") Double maxLng,
            @Param("limit") int limit
    );

    @Query(value = """
            with campaign_totals as (
              select
                c.id as campaign_id,
                cast(c.status as text) as status,
                coalesce((
                  select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                  from nhu_cau n
                  where n.chien_dich_id = c.id
                ), 0) as requested_amount,
                coalesce((
                  select sum(t.amount)
                  from giao_dich_tien t
                  join dong_gop d on d.id = t.dong_gop_id
                  where d.chien_dich_id = c.id
                    and t.status = 'VERIFIED'
                ), 0) +
                coalesce((
                  select sum(coalesce(ti.received_qty, 0) * coalesce(n.estimated_unit_value, 0))
                  from tiep_nhan_item ti
                  join dong_gop_item di on di.id = ti.dong_gop_item_id
                  join tiep_nhan tn on tn.id = ti.tiep_nhan_id
                  left join nhu_cau n on n.id = di.nhu_cau_id
                  where tn.chien_dich_id = c.id
                ), 0) as received_amount
              from chien_dich c
              where c.status <> 'DRAFT'
            )
            select
              count(*) as totalCampaigns,
              sum(case when status in ('FUNDRAISING_OPEN', 'OPERATING') then 1 else 0 end) as activeCampaigns,
              sum(case when requested_amount > 0 and received_amount >= requested_amount then 1 else 0 end) as targetReachedCampaigns,
              sum(case when status in ('CLOSED', 'ARCHIVED') then 1 else 0 end) as closedCampaigns
            from campaign_totals
            """, nativeQuery = true)
    CampaignMapSummaryProjection findCampaignMapSummary();

    @Query(value = """
            select
              c.id as id,
              c.name as name,
              c.description as description,
              cast(c.status as text) as status,
              cast(c.support_status as text) as supportStatus,
              c.is_sos as isSos,
              c.verified_at as verifiedAt,
              coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
              coalesce(dm_primary.name, 'Chưa phân loại') as categoryName,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.fundraising_start_at as fundraisingStartAt,
              c.fundraising_end_at as fundraisingEndAt,
              c.created_at as createdAt,
              coalesce(nullif((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0), (
                select sum(coalesce(yc.amount, 0))
                from yeu_cau_nhu_cau yc
                where yc.yeu_cau_id = c.yeu_cau_id
                  and yc.amount is not null
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            left join yeu_cau y on y.id = c.yeu_cau_id
            left join lateral (
              select dm.name
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
              order by cdm.is_primary desc, cdm.created_at asc
              limit 1
            ) dm_primary on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            where c.status <> 'DRAFT'
              and c.status <> 'READY'
              and coalesce(c.is_pinned, false) = true
            order by c.pinned_at desc nulls last, c.created_at desc
            """,
            nativeQuery = true)
    java.util.List<CampaignListItemProjection> findPinnedPublicCampaignListItems(org.springframework.data.domain.Pageable pageable);

    @Query(value = """
            select
              c.id as id,
              c.name as name,
              c.description as description,
              cast(c.status as text) as status,
              cast(c.support_status as text) as supportStatus,
              c.is_sos as isSos,
              c.verified_at as verifiedAt,
              coalesce(y.normalized_address, y.address_text, 'Chưa cập nhật địa điểm') as location,
              coalesce(dm_primary.name, 'Chưa phân loại') as categoryName,
              coalesce(cover_cd.file_url, cover_yc.file_url) as imageUrl,
              c.fundraising_start_at as fundraisingStartAt,
              c.fundraising_end_at as fundraisingEndAt,
              c.created_at as createdAt,
              coalesce(nullif((
                select sum(coalesce(n.required_amount, n.required_qty * n.estimated_unit_value, 0))
                from nhu_cau n
                where n.chien_dich_id = c.id
              ), 0), (
                select sum(coalesce(yc.amount, 0))
                from yeu_cau_nhu_cau yc
                where yc.yeu_cau_id = c.yeu_cau_id
                  and yc.amount is not null
              ), 0) as requestedAmount,
              coalesce((
                select sum(t.amount)
                from giao_dich_tien t
                join dong_gop d on d.id = t.dong_gop_id
                where d.chien_dich_id = c.id
                  and t.status = 'VERIFIED'
              ), 0) as receivedAmount,
              coalesce((
                select count(distinct d.id)
                from dong_gop d
                where d.chien_dich_id = c.id
                  and cast(d.status as text) not in ('REJECTED', 'CANCELLED')
              ), 0) as donorCount
            from chien_dich c
            left join yeu_cau y on y.id = c.yeu_cau_id
            left join lateral (
              select dm.name
              from chien_dich_danh_muc cdm
              join danh_muc dm on dm.id = cdm.danh_muc_id
              where cdm.chien_dich_id = c.id
              order by cdm.is_primary desc, cdm.created_at asc
              limit 1
            ) dm_primary on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'chien_dich'
                and ea.entity_id = c.id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_cd on true
            left join lateral (
              select a.file_url
              from entity_attachment ea
              join attachment a on a.id = ea.attachment_id
              where ea.entity_type = 'yeu_cau'
                and ea.entity_id = c.yeu_cau_id
                and coalesce(a.mime_type, '') ilike 'image/%'
              order by ea.created_at desc
              limit 1
            ) cover_yc on true
            where c.status <> 'DRAFT'
              and c.status <> 'READY'
              and c.fundraising_start_at is not null
              and c.fundraising_end_at is not null
              and c.fundraising_start_at <= now()
              and c.fundraising_end_at > now()
            order by donorCount desc, receivedAmount desc, c.created_at desc
            """,
            nativeQuery = true)
    java.util.List<CampaignListItemProjection> findTopOpenCampaignsByDonorCount(org.springframework.data.domain.Pageable pageable);
}
